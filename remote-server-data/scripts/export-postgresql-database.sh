#!/usr/bin/env bash
# 
# File:
#     checkifwebserverisrunning.sh
# 
# Description:
#     Script to check if the website server is running and restart it if it's not
# 



# Export the server's SQL data.
# Usage:
#   exportSQLData
exportSQLData() {
  ssh -i "${SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" -- "pg_dump -U postgres ${DATABASES_MAIN_DATABASE_NAME}"
}

# Export the server's SQL schema data.
# Usage:
#   expor


exportServerSQLSchemaData() {
  ssh -i "${SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" -- "pg_dump -U postgres --column-inserts --data-only --schema=${2} ${DATABASES_MAIN_DATABASE_NAME}"
}
        if [ "${SERVER_TYPE}" = 'PRODUCTION' ]; then
          exportDir+="${PROJECT_DATABASE_EXPORTS_DIR}/production"
        else
          exportDir+="${PROJECT_DATABASE_EXPORTS_DIR}/development"
        fi
        outDirc="${exportDir}/full"
        mkdir -p "${outDirc}"
        cd "${outDirc}"
        currDate="$(date +"%Y-%m-%d")"
        currTime="$(date +"%H-%M-%S")"
        currDateTime="${currDate}T${currTime}"
        outFileName="full-export-${currDateTime}.sql"
        exportSQLData > "${outFileName}"
        echo "[+] Full data exported to ${outFileName}"

        outDirc="${exportDir}/data-only/${currDate}"
        mkdir -p "${outDirc}"
        cd "${outDirc}"
        exportServerSQLSchemaData -d 'authentication' > authentication-schema-export.sql
        exportServerSQLSchemaData -d 'friends' > friends-schema-export.sql
        exportServerSQLSchemaData -d 'geofences' > geofences-schema-export.sql
        exportServerSQLSchemaData -d 'polls' > polls-schema-export.sql
        exportServerSQLSchemaData -d 'users' > users-schema-export.sql
        exportServerSQLSchemaData -d 'verification' > verification-schema-export.sql
        echo "[+] Divided data exported to ${outDirc}"
        ;;