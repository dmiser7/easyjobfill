#!/usr/bin/env bash
#
# Runs ON THE SERVER (piped over SSH by .github/workflows/deploy-website.yml).
#
# Usage: server-website.sh <action> <staging-dir>
#   preview   Show which files a deploy would add, change or delete. Changes nothing.
#   deploy    Back up the live site, copy in the new files, reinstall packages if
#             needed, restart the site and check that it answers. If the check
#             fails, the backup is restored automatically.
#   rollback  Restore the most recent backup and restart the site.
#
# This mirrors how the site was already run on the server
# (scripts/remote-server/remote-server-management.sh, "website sync/restart"):
# the site lives in /home/default/easyjobfill-website and runs "npm run dev" on port 3000.

set -euo pipefail

ACTION="${1:?action required}"
STAGING="${2:-/home/default/deploy-staging/easyjobfill-website}"

SITE_DIR="/home/default/easyjobfill-website"
BACKUP_ROOT="/home/default/deploy-backups"
KEEP_BACKUPS=5
PORT=3000
HEALTH_URL="http://127.0.0.1:${PORT}/"
HEALTH_TIMEOUT=240   # seconds; "npm run dev" compiles pages on first request

# Files on the server that are never overwritten or deleted by a deploy
RSYNC_EXCLUDES=(
  --exclude 'node_modules/'
  --exclude '.next/'
  --exclude '.git/'
  --exclude '.env'
  --exclude '.env.*'
  --exclude 'log-*.txt'
  --exclude 'src-bak*'
  --exclude '.claude/'
)

# Compare files by content (not timestamps) and keep the server's existing
# file owners, so a deploy only touches files whose content really changed.
RSYNC_OPTS=(-rlpD --checksum --no-owner --no-group)

log() { echo "[deploy] $*"; }

restart_site() {
  log "Restarting the website on port ${PORT}"
  local pid
  pid="$(fuser "${PORT}/tcp" 2>/dev/null | tr -d '[:space:]' || true)"
  if [ -n "${pid}" ]; then
    # Polite stop first so Next.js also shuts down its worker processes;
    # force it only if it is still holding the port after a few seconds.
    kill ${pid} || true
    for _ in 1 2 3 4 5; do
      fuser "${PORT}/tcp" >/dev/null 2>&1 || break
      sleep 1
    done
    pid="$(fuser "${PORT}/tcp" 2>/dev/null | tr -d '[:space:]' || true)"
    [ -n "${pid}" ] && kill -9 ${pid} || true
  fi
  # Never let a stray build overwrite the live site's .next folder
  pkill -f "next build" || true
  sleep 1
  # Same clean-up the existing watchdog script does: stray node processes use a lot of memory
  if [ -x /home/default/remote-server-data/scripts/kill-all-node-js-processes.sh ]; then
    /home/default/remote-server-data/scripts/kill-all-node-js-processes.sh || true
  fi
  sleep 1
  cd "${SITE_DIR}"
  local stamp
  stamp="$(date +"%Y-%m-%d_%H-%M-%S")"
  nohup npm run dev < /dev/null &> "${SITE_DIR}/log-${stamp}.txt" &
  disown || true
}

health_check() {
  log "Waiting for the site to answer (up to ${HEALTH_TIMEOUT}s)"
  local waited=0 code
  while [ "${waited}" -lt "${HEALTH_TIMEOUT}" ]; do
    code="$(curl -s -o /dev/null -w '%{http_code}' --max-time 60 "${HEALTH_URL}" || true)"
    if [ "${code}" = "200" ] || [ "${code}" = "304" ]; then
      log "Site is up (HTTP ${code})"
      return 0
    fi
    sleep 5
    waited=$((waited + 5))
  done
  log "Site did not answer with HTTP 200 (last status: ${code:-none})"
  return 1
}

latest_backup() {
  ls -1d "${BACKUP_ROOT}"/easyjobfill-website-* 2>/dev/null | sort | tail -n 1
}

restore_backup() {
  local backup="$1"
  log "Restoring backup ${backup}"
  rsync "${RSYNC_OPTS[@]}" --delete "${RSYNC_EXCLUDES[@]}" "${backup}/" "${SITE_DIR}/"
  if [ -f "${backup}/.package-lock.sha" ] && ! sha256sum -c --status "${backup}/.package-lock.sha" 2>/dev/null; then
    (cd "${SITE_DIR}" && npm install --no-audit --no-fund)
  fi
}

case "${ACTION}" in
  preview)
    log "Files a deploy would change (> = add/update, *deleting = remove):"
    rsync "${RSYNC_OPTS[@]}" --delete --dry-run --itemize-changes "${RSYNC_EXCLUDES[@]}" "${STAGING}/" "${SITE_DIR}/" \
      | grep -v '^\.d' || log "No differences."
    ;;

  deploy)
    [ -d "${STAGING}" ] || { log "Staging folder ${STAGING} is missing"; exit 1; }
    mkdir -p "${BACKUP_ROOT}"
    BACKUP="${BACKUP_ROOT}/easyjobfill-website-$(date +"%Y%m%d-%H%M%S")"
    log "Backing up the live site to ${BACKUP}"
    rsync -a "${RSYNC_EXCLUDES[@]}" "${SITE_DIR}/" "${BACKUP}/"
    (cd "${SITE_DIR}" && sha256sum package-lock.json > "${BACKUP}/.package-lock.sha" 2>/dev/null || true)

    OLD_LOCK="$(sha256sum "${SITE_DIR}/package-lock.json" 2>/dev/null | cut -d' ' -f1 || true)"

    log "Copying the new files into ${SITE_DIR}"
    rsync "${RSYNC_OPTS[@]}" --delete "${RSYNC_EXCLUDES[@]}" "${STAGING}/" "${SITE_DIR}/"

    # Same step the old manual "sync" did: make sure development mode is off
    sed -i 's/DEVELOPMENT_MODE: .*$/DEVELOPMENT_MODE: false,/' "${SITE_DIR}/src/constants/development-constants.js"

    NEW_LOCK="$(sha256sum "${SITE_DIR}/package-lock.json" | cut -d' ' -f1)"
    if [ "${OLD_LOCK}" != "${NEW_LOCK}" ] || [ ! -d "${SITE_DIR}/node_modules" ]; then
      log "Packages changed: running npm install"
      (cd "${SITE_DIR}" && npm install --no-audit --no-fund)
    fi

    restart_site
    if ! health_check; then
      log "New version failed the check. Rolling back automatically."
      restore_backup "${BACKUP}"
      restart_site
      health_check || log "WARNING: the site is still not answering after the rollback. Check the server."
      exit 1
    fi

    # Keep only the newest backups
    ls -1d "${BACKUP_ROOT}"/easyjobfill-website-* 2>/dev/null | sort | head -n -"${KEEP_BACKUPS}" | xargs -r rm -rf
    log "Deploy finished."
    ;;

  rollback)
    BACKUP="$(latest_backup)"
    [ -n "${BACKUP}" ] || { log "No backups found in ${BACKUP_ROOT}"; exit 1; }
    restore_backup "${BACKUP}"
    restart_site
    health_check
    log "Rolled back to ${BACKUP}."
    ;;

  *)
    log "Unknown action: ${ACTION}"
    exit 1
    ;;
esac
