#!/usr/bin/env bash
# 
# File:
#     postgresql-remote-server-backup-manager.sh
# 
# Description:
#     Manage local database backups sent to a remote server.
# 

readonly HERE="$(dirname "${0}")"
readonly ORIGIN_SERVER_IP_ADDRESS='207.246.92.210'
readonly ORIGIN_SERVER_SSH_PORT='22'
readonly ORIGIN_SERVER_POSTGRESQL_HOME_DIRECTORY='/var/lib/postgresql'
readonly ORIGIN_SERVER_POSTGRESQL_DATABSE_NAME='easyjobfill_main'
readonly BACKUP_SERVER_IP_ADDRESS='173.199.127.3'
readonly BACKUP_SERVER_SSH_PORT='5630'
readonly BACKUP_SERVER_LOCAL_SSH_KEY_PATH="${HERE}/script-data/easyjobfill_id_ed25519"
readonly BACKUP_SERVER_DATABASE_BACKUP_FILES_DIR="/mnt/blockstorage/database-backups"
readonly MAX_NUM_FILES_BEFORE_CLEANING_BACKUP_DIR=90
readonly NUM_FILES_TO_REMOVE_WHEN_MAX_REACHED=30

if [ "${1}" = 'backup-database' ]; then
    readonly ARG_MODE='BACKUP-DATABASE'
elif [ "${1}" = 'clean-backup-directory' ]; then
    readonly ARG_MODE='CLEAN-BACKUP-DIRECTORY'
else
    echo '[+] backup-postgresql-to-other-server.sh: First argument invalid'
    exit 1
fi

# Just for testing:
# ssh -p "${BACKUP_SERVER_SSH_PORT}" -i "${BACKUP_SERVER_LOCAL_SSH_KEY_PATH}" "root@${BACKUP_SERVER_IP_ADDRESS}"
# exit

case "${ARG_MODE}" in
    'BACKUP-DATABASE')
        currDate="$(date +"%Y-%m-%d_%H-%M-%S")"
        newFileName="backup-${currDate}"
        su - postgres -c "pg_dump '${ORIGIN_SERVER_POSTGRESQL_DATABSE_NAME}' > '${ORIGIN_SERVER_POSTGRESQL_HOME_DIRECTORY}/${newFileName}'"
        # su - postgres -c "touch '${ORIGIN_SERVER_POSTGRESQL_HOME_DIRECTORY}/${newFileName}'"
        rsync -az ${rsyncOpts} -e "ssh -p ${BACKUP_SERVER_SSH_PORT} -i ${BACKUP_SERVER_LOCAL_SSH_KEY_PATH} -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" \
            --progress "${ORIGIN_SERVER_POSTGRESQL_HOME_DIRECTORY}/${newFileName}" "root@${BACKUP_SERVER_IP_ADDRESS}:${BACKUP_SERVER_DATABASE_BACKUP_FILES_DIR}"
        rm "${ORIGIN_SERVER_POSTGRESQL_HOME_DIRECTORY}/${newFileName}"
        ;;
    'CLEAN-BACKUP-DIRECTORY')
        backupFilesListSorted="$(
            ssh -p "${BACKUP_SERVER_SSH_PORT}" -i "${BACKUP_SERVER_LOCAL_SSH_KEY_PATH}" "root@${BACKUP_SERVER_IP_ADDRESS}" "\
                cd ${BACKUP_SERVER_DATABASE_BACKUP_FILES_DIR}; \
                ls | sort; \
        ")"
        numFilesInDir="$(echo "${backupFilesListSorted}" | wc -l)"
        # echo '-----------CURR-----------'
        # echo "$backupFilesListSorted"
        # echo "$numFilesInDir"
        # echo '-----------! CURR-----------'
        if [ ${numFilesInDir} -gt ${MAX_NUM_FILES_BEFORE_CLEANING_BACKUP_DIR} ]; then
            filesToRemove="$(echo "${backupFilesListSorted}" | head -${NUM_FILES_TO_REMOVE_WHEN_MAX_REACHED})"
            ssh -p "${BACKUP_SERVER_SSH_PORT}" -i "${BACKUP_SERVER_LOCAL_SSH_KEY_PATH}" "root@${BACKUP_SERVER_IP_ADDRESS}" "\
                cd ${BACKUP_SERVER_DATABASE_BACKUP_FILES_DIR}; \
                rm "${filesToRemove}"; \
            "
        fi
        backupFilesListSorted="$(
            ssh -p "${BACKUP_SERVER_SSH_PORT}" -i "${BACKUP_SERVER_LOCAL_SSH_KEY_PATH}" "root@${BACKUP_SERVER_IP_ADDRESS}" "\
            cd ${BACKUP_SERVER_DATABASE_BACKUP_FILES_DIR}; \
            ls | sort; \
        ")"
        numFilesInDir="$(echo "${backupFilesListSorted}" | wc -l)"
        # echo '-----------NEW-----------'
        # echo "$backupFilesListSorted"
        # echo "$numFilesInDir"
        # echo '-----------! NEW-----------'
        ;;
esac

