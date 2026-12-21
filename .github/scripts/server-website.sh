#!/usr/bin/env bash
#
# Runs ON THE SERVER (piped over SSH by .github/workflows/deploy-website.yml).
#
# Usage: server-website.sh <action> <staging-dir>
#   preview      Show which files a deploy would add, change or delete. Changes nothing.
#   test         Start the new PRODUCTION build on port 3001 next to the live site,
#                load a few pages, then stop it. The live site is not touched.
#   deploy       Back up the live site, install the new production build, (re)start it
#                with PM2 on port 3000 and check it. If the check fails, the previous
#                version is restored automatically.
#   rollback     Restore the most recent backup.
#   back-to-dev  Emergency switch back to the old way of running the site
#                ("npm run dev" + the old 20-minute watchdog).

set -euo pipefail

ACTION="${1:?action required}"
STAGING="${2:-/home/default/deploy-staging/easyjobfill-website}"

SITE_DIR="/home/default/easyjobfill-website"
BACKUP_ROOT="/home/default/deploy-backups"
KEEP_BACKUPS=5
PORT=3000
TEST_PORT=3001
PM2_APP="easyjobfill-web"
OLD_PM2_APP="easyjobfill-prod"
MODE_FILE="${SITE_DIR}/.ejf-mode"
WATCHDOG="/home/default/remote-server-data/scripts/check-if-web-server-is-running.sh"
WATCHDOG_DEV_BACKUP="${WATCHDOG}.dev-mode.bak"
HEALTH_TIMEOUT=180
CHECK_PAGES=("/" "/auth/login" "/auth/register" "/privacy-policy")

# Files on the server that are never overwritten or deleted when copying source files
RSYNC_EXCLUDES=(
  --exclude 'node_modules/'
  --exclude '.next/'
  --exclude '.git/'
  --exclude '.env'
  --exclude '.env.*'
  --exclude 'log-*.txt'
  --exclude 'src-bak*'
  --exclude '.claude/'
  --exclude '.ejf-mode'
)
# Compare by content and keep the server's file owners
RSYNC_OPTS=(-rlpD --checksum --no-owner --no-group)

log() { echo "[deploy] $*"; }

current_mode() { cat "${MODE_FILE}" 2>/dev/null || echo "dev"; }

http_code() {
  curl -s -o /dev/null -w '%{http_code}' --max-time 60 "http://127.0.0.1:$1$2" || true
}

wait_for_port() {
  local port="$1" waited=0 code
  while [ "${waited}" -lt "${HEALTH_TIMEOUT}" ]; do
    code="$(http_code "${port}" /)"
    if [ "${code}" = "200" ]; then return 0; fi
    sleep 3
    waited=$((waited + 3))
  done
  return 1
}

check_pages() {
  local port="$1" failed=0 code
  for p in "${CHECK_PAGES[@]}"; do
    code="$(http_code "${port}" "${p}")"
    log "  ${p} -> HTTP ${code}"
    case "${code}" in 200|304|307|308) ;; *) failed=1 ;; esac
  done
  return "${failed}"
}

stop_dev_server() {
  log "Stopping the development server (npm run dev)"
  pkill -f "next build" || true
  pkill -f "npm run dev" || true
  # The dev server runs as plain "next" (no arguments); "next start" is the production server
  pkill -f "node_modules/.bin/next$" || true
  sleep 3
  pkill -9 -f "node_modules/.bin/next$" || true
  # Clean up worker processes left without a parent
  local p
  for p in $(pgrep -f "jest-worker/processChild.js" || true); do
    if [ "$(ps -o ppid= -p "${p}" | tr -d ' ')" = "1" ]; then kill "${p}" || true; fi
  done
  sleep 1
}

install_prod_watchdog() {
  if [ ! -f "${WATCHDOG_DEV_BACKUP}" ] && [ -f "${WATCHDOG}" ]; then
    cp -p "${WATCHDOG}" "${WATCHDOG_DEV_BACKUP}"
  fi
  cat > "${WATCHDOG}" <<'EOF'
#!/usr/bin/env bash
# Website watchdog (production mode). Run by root's crontab every 20 minutes.
# PM2 already restarts the site if it crashes; this also restarts it if it stops answering.
# The previous development-mode version is saved next to this file as *.dev-mode.bak
LOG_DIR='/home/default/app-saved-logs/website-logs'
check() { curl -s -o /dev/null -w '%{http_code}' --max-time 30 http://127.0.0.1:3000/ ; }
if [ "$(check)" != "200" ]; then
  sleep 20
  if [ "$(check)" != "200" ]; then
    mkdir -p "${LOG_DIR}"
    echo "Restarting website (PM2) on $(date)" >> "${LOG_DIR}/watchdog.log"
    /usr/local/bin/pm2 restart easyjobfill-web >> "${LOG_DIR}/watchdog.log" 2>&1 || true
  fi
fi
EOF
  chmod 755 "${WATCHDOG}"
}

restore_dev_watchdog() {
  if [ -f "${WATCHDOG_DEV_BACKUP}" ]; then
    cp -p "${WATCHDOG_DEV_BACKUP}" "${WATCHDOG}"
  fi
}

start_prod() {
  cd "${SITE_DIR}"
  if pm2 describe "${PM2_APP}" >/dev/null 2>&1; then
    log "Restarting ${PM2_APP} with PM2"
    pm2 restart "${PM2_APP}" --update-env >/dev/null
  else
    log "Creating PM2 app ${PM2_APP} (next start on port ${PORT})"
    pm2 start "${SITE_DIR}/node_modules/.bin/next" --name "${PM2_APP}" --cwd "${SITE_DIR}" \
      --max-memory-restart 3G --time -- start -p "${PORT}" >/dev/null
  fi
  # The old, crash-looping app is replaced by this one
  pm2 delete "${OLD_PM2_APP}" >/dev/null 2>&1 || true
  pm2 save >/dev/null
  # Make sure PM2 (and the site) come back after a server reboot
  if ! systemctl is-enabled pm2-root >/dev/null 2>&1; then
    log "Enabling PM2 at boot"
    pm2 startup systemd -u root --hp /root >/dev/null
    pm2 save >/dev/null
  fi
}

start_dev() {
  cd "${SITE_DIR}"
  pm2 stop "${PM2_APP}" >/dev/null 2>&1 || true
  pm2 save >/dev/null 2>&1 || true
  local pid
  pid="$(fuser "${PORT}/tcp" 2>/dev/null | tr -d '[:space:]' || true)"
  if [ -n "${pid}" ]; then kill ${pid} || true; fi
  sleep 2
  rm -rf "${SITE_DIR}/.next"
  nohup npm run dev < /dev/null &> "${SITE_DIR}/log-$(date +"%Y-%m-%d_%H-%M-%S").txt" &
  disown || true
  echo "dev" > "${MODE_FILE}"
}

backup_site() {
  mkdir -p "${BACKUP_ROOT}"
  local backup
  backup="${BACKUP_ROOT}/easyjobfill-website-$(date +"%Y%m%d-%H%M%S")"
  # Includes the production build (.next) and the mode file, not node_modules
  rsync -a --exclude 'node_modules/' --exclude '.next/cache/' --exclude 'log-*.txt' "${SITE_DIR}/" "${backup}/"
  (cd "${SITE_DIR}" && sha256sum package-lock.json > "${backup}/.package-lock.sha" 2>/dev/null || true)
  [ -f "${backup}/.ejf-mode" ] || echo "dev" > "${backup}/.ejf-mode"
  echo "${backup}"
}

restore_backup() {
  local backup="$1"
  log "Restoring backup ${backup}"
  rsync "${RSYNC_OPTS[@]}" --delete "${RSYNC_EXCLUDES[@]}" "${backup}/" "${SITE_DIR}/"
  if [ -d "${backup}/.next" ]; then
    rsync -a --delete --exclude 'cache/' "${backup}/.next/" "${SITE_DIR}/.next/"
  fi
  cp -p "${backup}/.ejf-mode" "${MODE_FILE}" 2>/dev/null || echo "dev" > "${MODE_FILE}"
  if [ -f "${backup}/.package-lock.sha" ] && ! (cd "${SITE_DIR}" && sha256sum -c --status "${backup}/.package-lock.sha" 2>/dev/null); then
    (cd "${SITE_DIR}" && npm install --no-audit --no-fund)
  fi
}

start_restored() {
  if [ "$(current_mode)" = "production" ]; then
    stop_dev_server
    install_prod_watchdog
    start_prod
  else
    log "Restored version runs in development mode"
    restore_dev_watchdog
    start_dev
  fi
}

case "${ACTION}" in
  preview)
    log "Site currently runs in: $(current_mode) mode"
    log "Files a deploy would change (> = add/update, *deleting = remove):"
    rsync "${RSYNC_OPTS[@]}" --delete --dry-run --itemize-changes "${RSYNC_EXCLUDES[@]}" "${STAGING}/" "${SITE_DIR}/" \
      | grep -v '^\.d' || log "No differences."
    ;;

  test)
    [ -d "${STAGING}/.next" ] || { log "No production build found in ${STAGING}"; exit 1; }
    ln -sfn "${SITE_DIR}/node_modules" "${STAGING}/node_modules"
    cd "${STAGING}"
    log "Starting the new production build on test port ${TEST_PORT}"
    nohup "${SITE_DIR}/node_modules/.bin/next" start -p "${TEST_PORT}" < /dev/null &> "${STAGING}/test-server.log" &
    TEST_PID=$!
    result=0
    if wait_for_port "${TEST_PORT}"; then
      log "Production build answers. Checking pages:"
      check_pages "${TEST_PORT}" || result=1
      log "Memory used by the production server: $(ps -o rss= -p "${TEST_PID}" | awk '{printf "%d MB", $1/1024}')"
    else
      log "Production build did not start. Its log:"
      tail -n 40 "${STAGING}/test-server.log" || true
      result=1
    fi
    kill "${TEST_PID}" 2>/dev/null || true
    sleep 2
    pkill -f "next start -p ${TEST_PORT}" 2>/dev/null || true
    rm -f "${STAGING}/node_modules"
    log "Test server stopped. Live site was not touched."
    exit "${result}"
    ;;

  deploy)
    [ -d "${STAGING}/.next" ] || { log "No production build found in ${STAGING}"; exit 1; }
    log "Site currently runs in: $(current_mode) mode"
    BACKUP="$(backup_site)"
    log "Backed up the live site to ${BACKUP}"

    OLD_LOCK="$(sha256sum "${SITE_DIR}/package-lock.json" 2>/dev/null | cut -d' ' -f1 || true)"

    log "Copying the new files into ${SITE_DIR}"
    rsync "${RSYNC_OPTS[@]}" --delete "${RSYNC_EXCLUDES[@]}" "${STAGING}/" "${SITE_DIR}/"
    sed -i 's/DEVELOPMENT_MODE: .*$/DEVELOPMENT_MODE: false,/' "${SITE_DIR}/src/constants/development-constants.js"

    NEW_LOCK="$(sha256sum "${SITE_DIR}/package-lock.json" | cut -d' ' -f1)"
    if [ "${OLD_LOCK}" != "${NEW_LOCK}" ] || [ ! -d "${SITE_DIR}/node_modules" ]; then
      log "Packages changed: running npm install"
      (cd "${SITE_DIR}" && npm install --no-audit --no-fund)
    fi

    if [ "$(current_mode)" != "production" ]; then
      stop_dev_server
    fi
    log "Installing the production build"
    rsync -a --delete --exclude 'cache/' "${STAGING}/.next/" "${SITE_DIR}/.next/"
    echo "production" > "${MODE_FILE}"
    install_prod_watchdog
    start_prod

    log "Waiting for the site to answer (up to ${HEALTH_TIMEOUT}s)"
    if wait_for_port "${PORT}" && check_pages "${PORT}"; then
      ls -1d "${BACKUP_ROOT}"/easyjobfill-website-* 2>/dev/null | sort | head -n -"${KEEP_BACKUPS}" | xargs -r rm -rf
      log "Deploy finished. The site now runs in production mode under PM2 (${PM2_APP})."
      pm2 ls
    else
      log "New version failed the check. Rolling back automatically."
      pm2 logs "${PM2_APP}" --lines 30 --nostream 2>/dev/null || true
      restore_backup "${BACKUP}"
      start_restored
      if wait_for_port "${PORT}"; then log "Previous version is back up."; else log "WARNING: the site is still not answering after the rollback. Check the server."; fi
      exit 1
    fi
    ;;

  rollback)
    BACKUP="$(ls -1d "${BACKUP_ROOT}"/easyjobfill-website-* 2>/dev/null | sort | tail -n 1)"
    [ -n "${BACKUP}" ] || { log "No backups found in ${BACKUP_ROOT}"; exit 1; }
    restore_backup "${BACKUP}"
    start_restored
    if wait_for_port "${PORT}"; then log "Rolled back to ${BACKUP} ($(current_mode) mode)."; else log "Site not answering after rollback."; exit 1; fi
    ;;

  back-to-dev)
    log "Switching back to development mode (npm run dev)"
    restore_dev_watchdog
    start_dev
    if wait_for_port "${PORT}"; then log "Site is up in development mode."; else log "Site not answering."; exit 1; fi
    ;;

  *)
    log "Unknown action: ${ACTION}"
    exit 1
    ;;
esac
