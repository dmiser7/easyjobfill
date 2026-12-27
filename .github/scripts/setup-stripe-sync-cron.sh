#!/usr/bin/env bash
# Installs a nightly job (4:17 AM server time) that syncs recruiter plans in the database from Stripe,
# using the admin key already stored in /etc/easyjobfill/backend.env. Safe to run more than once.
set -euo pipefail
cat > /usr/local/bin/ejf-stripe-sync.sh <<'SCRIPT'
#!/usr/bin/env bash
LOG=/var/log/ejf-stripe-sync.log
KEY=$(grep -E '^EJF_ADMIN_AUTHENTICATION_KEY=' /etc/easyjobfill/backend.env | head -1 | cut -d= -f2- | sed -e 's/^["'\'']//' -e 's/["'\'']$//')
if [ -z "$KEY" ]; then echo "$(date -Is) ERROR: admin key not found in backend.env" >> "$LOG"; exit 1; fi
RESULT=$(curl -s -m 300 -X POST -H "Authorization: Bearer $KEY" "http://127.0.0.1:2578/admin/stripe_sync?apply=true")
echo "$(date -Is) $(echo "$RESULT" | head -c 400)" >> "$LOG"
tail -n 500 "$LOG" > "$LOG.tmp" && mv "$LOG.tmp" "$LOG"
SCRIPT
chmod 700 /usr/local/bin/ejf-stripe-sync.sh
echo "17 4 * * * root /usr/local/bin/ejf-stripe-sync.sh" > /etc/cron.d/ejf-stripe-sync
chmod 644 /etc/cron.d/ejf-stripe-sync
echo "Nightly Stripe sync installed (4:17 AM server time). Log: /var/log/ejf-stripe-sync.log"
