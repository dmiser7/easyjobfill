#!/usr/bin/env bash
# 
# File:
#   server-postgresql-queries.sh
# 
# Description:
#   The server PostgreSQL queries
# 

readonly HERE="$(dirname "${0}")"
source "${HERE}/../constants"

SERVER_TYPE='PRODUCTION'
SERVER_IP_ADDRESS="${REMOTE_SERVER_PRODUCTION_IP_ADDRESS}"

# ============================================
#   Process the action
# ============================================

case "${1}" in

  'exec')
    echo '[+] Executing PostgreSQL commands...'
    ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "\
        psql -U postgres -d ${DATABASES_MAIN_DATABASE_NAME} -c 'select * from users.user_employee'; \
    "
    ;;

  'get-user')
    email='mikejones35@domain.com'
    echo '::Executing commands...'
    ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "\
        psql -U postgres -d ${CURRENTLY_USED_APP_NAME}_main -c \"\
             SELECT * FROM users.user_employee WHERE email_address = '${email}' \
        \" \
    "
    ;;

  'get-user-employees')
    echo '::Executing commands...'
    ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "\
        psql -U postgres -d ${CURRENTLY_USED_APP_NAME}_main -c \"\
             SELECT id,name,email_address,created_at FROM users.user_employee WHERE created_at > '2022-07-16' ORDER BY created_at DESC LIMIT 1000 \
        \" \
    "
    ;;

  'get-user-employee-log')
    echo '::Executing commands...'
    ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "\
        psql -U postgres -d ${CURRENTLY_USED_APP_NAME}_main -c \"\
             SELECT user_id,logged_out_at FROM users.user_employee_log \
             JOIN users.user_employee ON user_id = id WHERE created_at > '2022-05-01' ORDER BY created_at DESC \
             LIMIT 1000
        \" \
    "
    ;;

  'get-user-employees-with-log')
    echo '::Executing commands...'
    ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "\
        psql -U postgres -d ${CURRENTLY_USED_APP_NAME}_main -c \"\
             SELECT id,name,email_address,created_at,logged_in_at FROM users.user_employee JOIN users.user_employee_log ON id = user_id WHERE created_at > '2022-05-01' ORDER BY created_at DESC LIMIT 1000 \
        \" \
    "
    ;;

  'get-number-of-connections')
    echo '::Executing commands...'
    ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "\
        psql -U postgres -d ${CURRENTLY_USED_APP_NAME}_main -c \"\
             SELECT count(*) FROM pg_stat_activity \
        \" \
    "
    ;;

  *)
    echo "server-postgresql-queries.sh: action \"${1}\" not found" 1>&2
    ;;
    
esac
