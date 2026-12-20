#!/usr/bin/env bash
# 
# File:
#     check-if-wildfly-server-is-running.sh
# 
# Description:
#     The WildFly server monitor; checks if the server has gone down and restarts it is so
#     and optionally sends an email to necessary individuals if it went down.
# 

readonly CONFIG_SEND_EMAILS=false
readonly CONFIG_CURL_TIMEOUT_SECONDS=10
readonly CONFIG_REMOVE_SERVER_DATA_DIRECTORY='/home/default/remote-server-data'
readonly CONFIG_REMOVE_SERVER_DATA_HTML_DIRECTORY="${CONFIG_REMOVE_SERVER_DATA_DIRECTORY}/html"
readonly CONFIG_APP_SAVED_LOGS_DIRECTORY='/home/default/app-saved-logs'
readonly CONFIG_APP_SAVED_LOGS_BACKEND_LOGS_DIRECTORY="${CONFIG_APP_SAVED_LOGS_DIRECTORY}/backend-logs"

readonly APP_PUBLIC_DOMAIN='easyjobfill.com'
readonly WILDFLY_LOG_DIRECTORY='/opt/wildfly/standalone/log'
# Note: The users defined in the "To" section of the sent HTML file will
#       override the users passed to msmtp.
readonly SERVER_CRASH_EMAIL_RECIPIENTS=('user@domain.com')

# readonly CURRENT_WORKING_DIRECTORY="$(cd -- "$(dirname "$0")" >/dev/null 2>&1 ; pwd -P)"
readonly CURRENT_WORKING_DIRECTORY="$(dirname "${0}")"

readonly CURRENT_SERVER_TYPE="$(cat /home/default/remote-server-data/SERVER)"
if [ "${CURRENT_SERVER_TYPE}" = 'PRODUCTION' ]; then
    EMAIL_HTML_FILE_PATH="${CONFIG_REMOVE_SERVER_DATA_HTML_DIRECTORY}/server-crash-email-body-production.html"
elif [ "${CURRENT_SERVER_TYPE}" = 'DEVELOPMENT' ]; then
    EMAIL_HTML_FILE_PATH="${CONFIG_REMOVE_SERVER_DATA_HTML_DIRECTORY}/server-crash-email-body-development.html"
fi

# We need to use a timeout for this curl command because if it fails to connect to the
# server, it for some reason will take a long time and then finally stop the server,
# causing it to restart.
curlOutput="$(timeout "${CONFIG_CURL_TIMEOUT_SECONDS}" curl -s -H 'Content-Type: application/json' \
        "https://${APP_PUBLIC_DOMAIN}:443/api/ping/check_if_server_is_alive")"

echo "::Curl output: ${curlOutput}"

# If texts "status" and "OK" was not found in the curl output.
if [ $(echo "${curlOutput}" | grep -c 'status') -eq 0 ] && [ $(echo "${curlOutput}" | grep -c 'OK') -eq 0 ]; then
    if [ ! -d "${CONFIG_APP_SAVED_LOGS_BACKEND_LOGS_DIRECTORY}" ]; then
        mkdir -p "${CONFIG_APP_SAVED_LOGS_BACKEND_LOGS_DIRECTORY}"
    fi
    currDate="$(date +"%m.%d.%y_%H-%M-%S")"
    cp "${WILDFLY_LOG_DIRECTORY}/server.log" "${CONFIG_APP_SAVED_LOGS_BACKEND_LOGS_DIRECTORY}/server-${currDate}.log"
    "${CURRENT_WORKING_DIRECTORY}/restart-wildfly-server.sh"

    if [ "${CONFIG_SEND_EMAILS}" = 'true' ]; then
        echo '::Sending server crash email'
        cat "${EMAIL_HTML_FILE_PATH}" | msmtp -a default "${SERVER_CRASH_EMAIL_RECIPIENTS[@]}"
    fi
fi


# =========================================================
#   Python alternative
# =========================================================

# Warning: Using a heredoc to run the Python command (i.e. "python <(cat <<-EOF") causes
# #          a Docker container to exit when piped to.
# echo "${curlOutput}" | python -c "\
# import json,sys;\
# \
# respJsonObje = None;\
# # This is the only way to use a try catch in a single line.
# exec(\"try: respJsonObje = json.load(sys.stdin); \nexcept: sys.exit(1)\");\
# \
# sys.exit(0) if 'message' in respJsonObje else sys.exit(1);\
# "

# if [ $? -ne 0 ]; then
#   cp "${WILDFLY_LOG_DIRECTORY}/server.log" ~/"server.log.crash"
  
#   cat server-crash-email-body.html | msmtp -a default "${SERVER_CRASH_EMAIL_RECIPIENTS[@]}"
  
#   /opt/wildfly/bin/jboss-cli.sh --connect --command=:reload
# fi

