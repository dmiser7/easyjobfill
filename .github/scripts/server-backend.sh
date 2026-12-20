#!/usr/bin/env bash
#
# Runs ON THE SERVER (piped over SSH by .github/workflows/deploy-backend.yml).
#
# Usage: server-backend.sh <action>
#   check     Report Java/WildFly versions, which secrets are set (names only),
#             and compare the new build with the one running now. Changes nothing.
#   deploy    Back up the running backend, install the new build, restart WildFly
#             and check the API answers. If it doesn't, the backup is restored.
#   rollback  Restore the most recent backup and restart WildFly.
#
# Mirrors the existing setup (scripts/remote-server/remote-server-management.sh and
# remote-server-data/scripts/restart-wildfly-server.sh).

set -euo pipefail

ACTION="${1:?action required}"

EAR_NAME="backend-1.0-SNAPSHOT.ear"
WILDFLY_HOME="/opt/wildfly"
DEPLOY_DIR="${WILDFLY_HOME}/standalone/deployments"
LIVE_EAR="${DEPLOY_DIR}/${EAR_NAME}"
STAGED_EAR="/home/default/deploy-staging/backend/${EAR_NAME}"
BACKUP_ROOT="/home/default/deploy-backups/backend"
KEEP_BACKUPS=5
ENV_FILE="/etc/easyjobfill/backend.env"
STANDALONE_CONF="${WILDFLY_HOME}/bin/standalone.conf"
HOOK_LINE="[ -f ${ENV_FILE} ] && . ${ENV_FILE}  # easyJOBFILL secrets (added by deploy)"
HEALTH_URL="http://127.0.0.1:2578/ping/check_if_server_is_alive"
HEALTH_TIMEOUT=240
REQUIRED_VARS=(
  EJF_STRIPE_API_SECRET
  EJF_NOTIFICATIONS_EMAIL_PASSWORD
  EJF_ENDPOINT_GENERAL_SECRET_KEY
  EJF_ADMIN_AUTHENTICATION_KEY
  EJF_AGREEMENTS_ENDPOINT_KEY
)

log() { echo "[backend] $*"; }

class_version() {
  # Java class-file major version of BackendConstants inside an EAR (55 = Java 11, 61 = Java 17)
  local ear="$1" tmp
  tmp="$(mktemp -d)"
  if unzip -q -o "${ear}" -d "${tmp}" 2>/dev/null; then
    local jar
    jar="$(find "${tmp}" -maxdepth 1 -name 'ejb*.jar' | head -n 1)"
    if [ -n "${jar}" ] && unzip -q -o "${jar}" 'com/easyjobfill/backend/base/BackendConstants.class' -d "${tmp}/c" 2>/dev/null; then
      od -An -j6 -N2 -tu1 "${tmp}/c/com/easyjobfill/backend/base/BackendConstants.class" | awk '{print $1*256+$2}'
    else
      echo "unknown"
    fi
  else
    echo "unknown"
  fi
  rm -rf "${tmp}"
}

secrets_status() {
  local missing=0 v
  for v in "${REQUIRED_VARS[@]}"; do
    if [ -f "${ENV_FILE}" ] && grep -Eq "^export ${v}=..+" "${ENV_FILE}"; then
      log "  ${v}: set"
    else
      log "  ${v}: MISSING"
      missing=1
    fi
  done
  return "${missing}"
}

ping_ok() {
  local out
  out="$(curl -s --max-time 10 "${HEALTH_URL}" 2>/dev/null || true)"
  [[ "${out}" == *OK* ]]
}

stop_wildfly() {
  log "Stopping WildFly"
  "${WILDFLY_HOME}/bin/jboss-cli.sh" --connect command=:shutdown >/dev/null 2>&1 || true
  sleep 3
  local pid
  for port in 8443 2578; do
    pid="$(fuser "${port}/tcp" 2>/dev/null | tr -d '[:space:]' || true)"
    [ -n "${pid}" ] && kill -9 ${pid} || true
  done
  sleep 1
}

start_wildfly() {
  log "Starting WildFly"
  nohup su - default -c "${WILDFLY_HOME}/bin/standalone.sh -c standalone.xml" < /dev/null &>/dev/null &
  disown || true
}

health_check() {
  log "Waiting for the API to answer (up to ${HEALTH_TIMEOUT}s)"
  local waited=0
  while [ "${waited}" -lt "${HEALTH_TIMEOUT}" ]; do
    if [ -f "${LIVE_EAR}.failed" ]; then
      log "WildFly reported the deployment FAILED:"
      head -c 2000 "${LIVE_EAR}.failed" || true
      echo
      return 1
    fi
    if ping_ok; then
      log "API is up."
      return 0
    fi
    sleep 5
    waited=$((waited + 5))
  done
  log "API did not answer in time."
  return 1
}

install_ear() {
  local src="$1"
  rm -f "${LIVE_EAR}.failed" "${LIVE_EAR}.deployed" "${LIVE_EAR}.undeployed" "${LIVE_EAR}.isdeploying"
  cp "${src}" "${LIVE_EAR}"
  chown default: "${LIVE_EAR}" 2>/dev/null || true
}

ensure_hook() {
  if ! grep -qF "${ENV_FILE}" "${STANDALONE_CONF}"; then
    log "Adding the secrets file to ${STANDALONE_CONF} (backup: standalone.conf.before-secrets)"
    cp -n "${STANDALONE_CONF}" "${STANDALONE_CONF}.before-secrets"
    printf '\n%s\n' "${HOOK_LINE}" >> "${STANDALONE_CONF}"
  fi
}

latest_backup() {
  ls -1d "${BACKUP_ROOT}"/* 2>/dev/null | sort | tail -n 1
}

case "${ACTION}" in
  check)
    log "Java on the server:"
    java -version 2>&1 | sed 's/^/[backend]   /'
    log "WildFly folder: $(ls -d /opt/wildfly* 2>/dev/null | tr '\n' ' ')"
    if [ -f "${LIVE_EAR}" ]; then
      log "Running build: $(stat -c '%y, %s bytes' "${LIVE_EAR}")"
      log "  compiled for class version: $(class_version "${LIVE_EAR}")  (55 = Java 11, 61 = Java 17)"
    else
      log "Running build: NOT FOUND at ${LIVE_EAR}"
    fi
    if [ -f "${STAGED_EAR}" ]; then
      log "New build: $(stat -c '%s bytes' "${STAGED_EAR}"), class version: $(class_version "${STAGED_EAR}")"
    fi
    markers=""
    for f in "${LIVE_EAR}".*; do [ -e "${f}" ] && markers+="$(basename "${f}") "; done
    log "Deployment markers: ${markers:-none}"
    log "Secrets file ${ENV_FILE}:"
    if [ -f "${ENV_FILE}" ]; then
      log "  permissions: $(stat -c '%U:%G %a' "${ENV_FILE}")"
    fi
    secrets_status || log "Some secrets are missing. Deploy will refuse to run until they are set."
    if grep -qF "${ENV_FILE}" "${STANDALONE_CONF}" 2>/dev/null; then
      log "WildFly is set to load the secrets file: yes"
    else
      log "WildFly is set to load the secrets file: not yet (deploy adds it)"
    fi
    if ping_ok; then log "API health right now: OK"; else log "API health right now: NOT answering"; fi
    ;;

  deploy)
    [ -f "${STAGED_EAR}" ] || { log "New build not found at ${STAGED_EAR}"; exit 1; }
    log "Checking secrets:"
    secrets_status || { log "Refusing to deploy: set the missing secrets in ${ENV_FILE} first (see SECRETS.md)."; exit 1; }
    chown root:default "${ENV_FILE}" && chmod 640 "${ENV_FILE}"
    ensure_hook

    mkdir -p "${BACKUP_ROOT}"
    BACKUP="${BACKUP_ROOT}/$(date +"%Y%m%d-%H%M%S")"
    mkdir -p "${BACKUP}"
    if [ -f "${LIVE_EAR}" ]; then
      cp -p "${LIVE_EAR}" "${BACKUP}/${EAR_NAME}"
      log "Backed up the running build to ${BACKUP}"
    fi

    stop_wildfly
    install_ear "${STAGED_EAR}"
    start_wildfly

    if ! health_check; then
      log "New build failed. Rolling back automatically."
      stop_wildfly
      if [ -f "${BACKUP}/${EAR_NAME}" ]; then
        install_ear "${BACKUP}/${EAR_NAME}"
      fi
      start_wildfly
      health_check || log "WARNING: the API is still not answering after the rollback. Check the server."
      exit 1
    fi

    ls -1d "${BACKUP_ROOT}"/* 2>/dev/null | sort | head -n -"${KEEP_BACKUPS}" | xargs -r rm -rf
    log "Deploy finished."
    ;;

  rollback)
    BACKUP="$(latest_backup)"
    [ -n "${BACKUP}" ] && [ -f "${BACKUP}/${EAR_NAME}" ] || { log "No backup found in ${BACKUP_ROOT}"; exit 1; }
    stop_wildfly
    install_ear "${BACKUP}/${EAR_NAME}"
    start_wildfly
    health_check
    log "Rolled back to ${BACKUP}."
    ;;

  *)
    log "Unknown action: ${ACTION}"
    exit 1
    ;;
esac
