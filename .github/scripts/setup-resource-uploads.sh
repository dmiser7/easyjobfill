#!/usr/bin/env bash
# One-time server setup so the admin can upload documents and videos in Site Settings.
#   1. Creates /var/lib/easyjobfill/resources (owned by the WildFly user)
#   2. nginx: serves those files at /resources/ and allows uploads up to ~1 GB on /api/app_settings/files only
#   3. WildFly: raises the request size limit from the default 10 MB
# Safe to run more than once. Backs up the nginx config and restores it if the check fails.
set -euo pipefail
cd /tmp

RES_DIR=/var/lib/easyjobfill/resources
MARKER="# ejf-resource-uploads"

WF_PID=$(pgrep -f jboss-modules | head -1 || true)
WF_USER=$( [ -n "$WF_PID" ] && ps -o user= -p "$WF_PID" | tr -d ' ' || echo root )
echo "WildFly runs as: $WF_USER"

mkdir -p "$RES_DIR"
chown "$WF_USER" "$RES_DIR"
chmod 755 /var/lib/easyjobfill "$RES_DIR"
echo "Folder ready: $RES_DIR"

NGINX_FILE=$(grep -l "location /api/" /etc/nginx/nginx.conf /etc/nginx/conf.d/*.conf /etc/nginx/sites-enabled/* 2>/dev/null | head -1 || true)
if [ -z "$NGINX_FILE" ]; then
  echo "ERROR: could not find the nginx file with 'location /api/'"; exit 1
fi
echo "nginx file: $NGINX_FILE"
if grep -q "$MARKER" "$NGINX_FILE"; then
  echo "nginx already set up, skipping"
else
  BACKUP="$NGINX_FILE.bak-$(date +%F_%H-%M)"
  cp -p "$NGINX_FILE" "$BACKUP"
  SNIPPET=$(mktemp)
  cat > "$SNIPPET" <<'NGX'
	    # ejf-resource-uploads
	    location /resources/ {
	        alias /var/lib/easyjobfill/resources/;
	        add_header X-Content-Type-Options nosniff;
	    }
	    location = /api/app_settings/files {
	        client_max_body_size 1100m;
	        proxy_request_buffering off;
	        proxy_read_timeout 900s;
	        proxy_send_timeout 900s;
	        rewrite ^/api/(.*)$ /$1 break;
	        proxy_pass http://127.0.0.1:2578;
	    }

NGX
  awk -v snip="$SNIPPET" '
    /location \/api\/[[:space:]]*\{/ { while ((getline line < snip) > 0) print line; close(snip) }
    { print }
  ' "$BACKUP" > "$NGINX_FILE"
  rm -f "$SNIPPET"
  if nginx -t; then
    systemctl reload nginx
    echo "nginx updated (backup: $BACKUP)"
  else
    cp -p "$BACKUP" "$NGINX_FILE"
    echo "ERROR: nginx check failed, original config restored"; exit 1
  fi
fi

CLI=/opt/wildfly/bin/jboss-cli.sh
CURRENT=$("$CLI" --connect --commands="/subsystem=undertow/server=default-server/http-listener=default:read-attribute(name=max-post-size)" 2>/dev/null | grep -o '"result" => [0-9L]*' | grep -o '[0-9]*' || true)
echo "WildFly max upload now: ${CURRENT:-unknown} bytes"
if [ "${CURRENT:-0}" != "1153433600" ]; then
  "$CLI" --connect --commands="/subsystem=undertow/server=default-server/http-listener=default:write-attribute(name=max-post-size,value=1153433600),:reload"
  echo "WildFly limit raised to 1.1 GB, reloading..."
  for i in $(seq 1 60); do
    sleep 2
    if curl -sf http://127.0.0.1:2578/ping/check_if_server_is_alive >/dev/null; then
      echo "WildFly is back up"; break
    fi
  done
fi

curl -s -o /dev/null -w "Backend health: HTTP %{http_code}\n" http://127.0.0.1:2578/ping/check_if_server_is_alive
echo "RESOURCE UPLOAD SETUP DONE"
