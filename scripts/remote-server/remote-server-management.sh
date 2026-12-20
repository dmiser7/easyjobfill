#!/usr/bin/env bash
# 
# File:
#   remote-server-management.sh
# 
# Description:
#   The remote server management script
# 

readonly HERE="$(dirname "${0}")"
source "${HERE}/../constants"

SERVER_TYPE='PRODUCTION'
SERVER_IP_ADDRESS="${REMOTE_SERVER_PRODUCTION_IP_ADDRESS}"

# ============================================
#   Utility functions
# ============================================

# Sync files to the server.
# Usage:
#   syncFilesToServer <ip_address> <source_directory> <destination_directory>
syncFilesToServer() {
    local rsyncOpts=''
    OPTS="$(getopt -q -o d --long delete -n 'remote-server-management.sh: #syncFilesToServer()' -- "${@}")"
    if [ "$?" -ne 0 ]; then
        echo '[+] remote-server-management.sh: #syncFilesToServer(): unrecognized option' 1>&2
        exit 1
    fi
    eval set -- "${OPTS}"
    while true; do
      case "${1}" in
        --delete|-d)
          rsyncOpts+=' --delete'
          shift
          ;;
        --)
          shift
          break
          ;;
        *)
          break
          ;;
      esac
      shift
    done
    rsync -az ${rsyncOpts} -e "ssh -i ${REMOTE_SERVER_LOCAL_SSH_KEY_PATH} -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" --progress \
          "${2}" "root@${SERVER_IP_ADDRESS}:${3}"
}

updateConnectedServerVarInBackendConstantsFile() {
  while getopts :ldp OPT; do
    case "${OPT}" in
      'local' | 'l')
        servType='LOCAL'
        ;;
      'development' | 'd')
        servType='DEVELOPMENT'
        ;;
      'production' | 'p')
        servType='PRODUCTION'
        ;;
    esac
  done

  constantsFile="${PROJECT_BACKEND_DIRECTORY}/ejb/src/main/java/com/easyjobfill/backend/base/BackendConstants.java"
  shift $((OPTIND-1))
  if [ -n "${servType}" ]; then
    sedRegx='s/\(.*static final Server CONNECTED_SERVER = Server.\)'
    sedRegx+="\(LOCAL\|DEVELOPMENT\|PRODUCTION\)\(.*\)/\1${servType}\3/"
    sed -i "${sedRegx}" "${constantsFile}"
  fi
}

# ============================================
#   Process the action
# ============================================

case "${1}" in
  'ssh' | 's' | '')
    # doctl compute ssh --ssh-user "${REMOTE_SERVER_MAIN_USER_NAME}" "${DROPLET_NAME}"
    # doctl compute ssh --ssh-key-path ~/.ssh/digital_ocean_id_rsa "${DROPLET_NAME}"
    # sshpass -f <(printf '%s\n' "${SERVER_USER_PASSWORD}") ssh "${REMOTE_SERVER_MAIN_USER_NAME}"@"${SERVER_IP_ADDRESS}"
    # ssh -i ~/.ssh/digital_ocean_id_rsa "${REMOTE_SERVER_MAIN_USER_NAME}"@"${SERVER_IP_ADDRESS}"
    ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}"
    ;;

  'ssh-user-postgres')
    ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "postgres@${SERVER_IP_ADDRESS}"
    ;;

  'sync-server-data' | 'sync-base-data' | 'sync-base')
    echo '[+] Syncing...'
    mkdir -p "${PROJECT_SERVER_DATA_DIRECTORY}"
    syncFilesToServer --delete "${SERVER_IP_ADDRESS}" "${PROJECT_SERVER_DATA_DIRECTORY}/" "${REMOTE_SERVER_SERVER_DATA_DIR}"
    # We need to give the server data directory public read access so that files withing
    # it can be accessed by Postgres.
    ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "chmod 755 ${REMOTE_SERVER_SERVER_DATA_DIR}"
    ;;

  'sync')
    $0 ${SCRIPT_OPTS} sync-server-data
    $0 ${SCRIPT_OPTS} wildfly sync
    $0 ${SCRIPT_OPTS} postgresql sync-setup-files
    $0 ${SCRIPT_OPTS} postgresql sync-database-files
    ;;

  'clean')
    echo '[+] Cleaning files...'
    ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "\
        rm -rf ${REMOTE_SERVER_POSTGRES_HOME_DIR}/user-postgresql-base-setup; \
        rm -rf ${REMOTE_SERVER_POSTGRES_HOME_DIR}/user-postgresql-setup; \
        rm -rf ${REMOTE_SERVER_POSTGRES_HOME_DIR}/user-postgresql; \
    "
    ;;

  'pull-temporary' | 'pull-temp' | 'pull')
    rsync -az -e "ssh -i ${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}:${REMOTE_SERVER_PULL_DATA_DIR}" .
    ;;

  'wildfly' | 'wild' | 'w')
    case "${2}" in
      'deploy' | 'dep' | 'd')
        updateConnectedServerVarInBackendConstantsFile -p
        "${PROJECT_SCRIPTS_DIRECTORY}/main.sh" backend ${SCRIPT_OPTS} deploy "${SERVER_TYPE}"
        #"${PROJECT_SCRIPTS_DIRECTORY}/main/main.sh" backend proguard
        $0 ${SCRIPT_OPTS} wildfly sync
        ;;

      'sync')
        echo '[+] Syncing EAR jar to server...'
        syncFilesToServer -d "${SERVER_IP_ADDRESS}" "${PROJECT_BACKEND_DIRECTORY}/build/libs/${PROJECT_BACKEND_MODULE_EAR_FILE_NAME}" \
            "${REMOTE_SERVER_WILDFLY_HOME_DIR}/standalone/deployments/"
        ;;

      'log' | 'l')
        ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "tail -f ${REMOTE_SERVER_WILDFLY_HOME_DIR}/standalone/log/server.log;"
        ;;

      'log-cat' | 'l-c')
        ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "${REMOTE_SERVER_WILDFLY_HOME_DIR}/bin/jboss-cli.sh --connect \
            command=/subsystem=logging/:read-log-file\(name=server.log,lines=-1,skip=0\)"
        ;;

      'start' | 'restart')
        echo '[+] Shutting down WildFly server'
        $0 ${SCRIPT_OPTS} wildfly shutdown
        sleep .2
        echo '[+] Starting WildFly server'
        ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "su - default -c \"/opt/wildfly/bin/standalone.sh -c standalone.xml\""
        ;;

      'shutdown' | 'stop')
        ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" -- "${REMOTE_SERVER_WILDFLY_HOME_DIR}/bin/jboss-cli.sh --connect command=:shutdown; \
            sleep 2; kill -9 \"\$(fuser ${SERVER_SSL_PORT}/tcp 2>/dev/null | tr -d '[:space:]')\""
        ;;

      'copy-configuration-files')
        ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "\
            #cp ${REMOTE_SERVER_SERVER_DATA_APPLICATION_COMPONENTS_DIR_WILDFLY_DIR}/configurations/standalone.conf \
            #       ${REMOTE_SERVER_WILDFLY_HOME_DIR}/bin; \
            cp ${REMOTE_SERVER_SERVER_DATA_APPLICATION_COMPONENTS_DIR_WILDFLY_DIR}/configurations/standalone.xml \
                    ${REMOTE_SERVER_SERVER_DATA_APPLICATION_COMPONENTS_DIR_WILDFLY_DIR}/configurations/ssl-users.properties \
                    ${REMOTE_SERVER_WILDFLY_HOME_DIR}/standalone/configuration; \
            cp -r ${REMOTE_SERVER_SERVER_DATA_APPLICATION_COMPONENTS_DIR_WILDFLY_DIR}/ssl ${REMOTE_SERVER_WILDFLY_HOME_DIR}/standalone; \
            chown -R default: /opt/wildfly; \
        "
        ;;

      *)
        echo "[+] remote-server-management.sh: action \"${2}\" not found" 1>&2
        ;;
    esac
    ;;

  'website' | 'web')
    case "${2}" in
      'start' | 'restart')
        ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" " \
                killproconport() { sudo kill -9 \"\$(fuser \"\${1}\"/tcp 2>/dev/null | tr -d '[:space:]')\"; }; \
                killproconport 3000; \
                sleep 1; \
                cd ${REMOTE_SERVER_WEBSITE_APP_DIR}; \
                currentDate=\"\$(date +\"%Y-%m-%d_%H-%M-%S\")\"; \
                nohup npm run dev &> \"${REMOTE_SERVER_WEBSITE_APP_DIR}/log-\${currentDate}.txt\" & \
            "
        ;;

      'stop')
        ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" " \
                killproconport() { sudo kill -9 \"\$(fuser \"\${1}\"/tcp 2>/dev/null | tr -d '[:space:]')\"; }; \
                killproconport 3000 \
            "
        ;;

      'sync')
        sed -i 's/DEVELOPMENT_MODE: .*$/DEVELOPMENT_MODE: false,/' "${PROJECT_WEBSITE_DIRECTORY}/src/constants/development-constants.js"
        rsync -az -e "ssh -i ${REMOTE_SERVER_LOCAL_SSH_KEY_PATH} -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null" \
                --delete --progress "${PROJECT_WEBSITE_DIRECTORY}" "root@${SERVER_IP_ADDRESS}:/home/${REMOTE_SERVER_MAIN_USER_NAME}" \
                --exclude 'easyjobfill-website/src-bak*' \
                --exclude 'easyjobfill-website/.next' \
                --exclude 'easyjobfill-website/node_modules' \
                --exclude 'easyjobfill-website/.git'
        ;;

      *)
        echo "[+] remote-server-management.sh: action \"${1}\" not found" 1>&2
        ;;
    esac
    ;;

  'postgresql' | 'postgres' | 'post' | 'p')
    case "${2}" in
      'sync-setup-files')
        echo -e "[+] Syncing databse configuration files"
        syncFilesToServer "${SERVER_IP_ADDRESS}" "${PROJECT_SERVER_DATA_APPLICATION_COMPONENTS_DIRECTORY}/postgresql/" \
            "/etc/postgresql/${REMOTE_SERVER_POSTGRES_VERSION}/main"
        syncFilesToServer -d "${SERVER_IP_ADDRESS}" "${PROJECT_SCRIPTS_DIRECTORY}/application-setup/postgresql-setup" \
            "${REMOTE_SERVER_POSTGRES_HOME_DIR}/"
        ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "\
            mv ${REMOTE_SERVER_POSTGRES_HOME_DIR}/postgresql-setup ${REMOTE_SERVER_POSTGRES_HOME_DIR}/user-postgresql-setup; \
            chown -R postgres: ${REMOTE_SERVER_POSTGRES_HOME_DIR}; \
            chown -R postgres: ${REMOTE_SERVER_POSTGRES_CONFIGURATIONS_DIR}; \
            chmod 700 -R ${REMOTE_SERVER_POSTGRES_DATA_DIR}; \
        # "
        ;;

      'sync-database-files')
        echo -e "[+] Syncing database files"
        syncFilesToServer -d "${SERVER_IP_ADDRESS}" "${PROJECT_POSTGRESQL_DIRECTORY}" "${REMOTE_SERVER_POSTGRES_HOME_DIR}"
        ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "\
            rm -rf ${REMOTE_SERVER_POSTGRES_HOME_DIR}/user-postgresql; \
            mv ${REMOTE_SERVER_POSTGRES_HOME_DIR}/postgresql ${REMOTE_SERVER_POSTGRES_HOME_DIR}/user-postgresql; \
            chown -R postgres: ${REMOTE_SERVER_POSTGRES_HOME_DIR}/user-postgresql; \
        "
        ;;

      'SETUP')
        echo Setup disabled - Uncomment this to continue
        exit
        exit

        echo '[+] Will be setting up the database in 12 seconds...'
        sleep 12
        $0 ${SCRIPT_OPTS} postgresql sync-setup-files
        $0 ${SCRIPT_OPTS} postgresql sync-database-files
        ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "\
            su - postgres -c \"\
                mkdir -p /tmp/postgresql-setup; \
                cp ${REMOTE_SERVER_POSTGRES_HOME_DIR}/user-postgresql/schemas/files/sample-resume.pdf /tmp/postgresql-setup; \
                ${REMOTE_SERVER_POSTGRES_HOME_DIR}/user-postgresql-setup ${DATABASES_MAIN_DATABASE_NAME} \
                      ${DATABASES_USER_PUBLIC} '${DATABASES_USER_PUBLIC_PASSWORD}' \"${REMOTE_SERVER_POSTGRES_HOME_DIR}/user-postgresql\"; \
                rm -rf ${REMOTE_SERVER_POSTGRES_HOME_DIR}/user-postgresql ${REMOTE_SERVER_POSTGRES_HOME_DIR}/user-postgresql-base-setup; \
                rm -rf ${REMOTE_SERVER_POSTGRES_HOME_DIR}/user-postgresql ${REMOTE_SERVER_POSTGRES_HOME_DIR}/user-postgresql-setup; \
            \" \
        "
         # Warn the user to run the following command to not not keep this command in the
         # history for safety. Note that this command can't be run from a bash script.
         echo -e "\n::Please run \`history -d -2\` to remove this command from the history."
        ;;

      'export')
        if [ "${SERVER_TYPE}" = 'PRODUCTION' ]; then
          exportDir+="${PROJECT_DATABASE_EXPORTS_DIRECTORY}/production"
        else
          exportDir+="${PROJECT_DATABASE_EXPORTS_DIRECTORY}/development"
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
        if [ "${CURRENTLY_USED_APP_NAME}" = 'places' ]; then
          exportServerSQLSchemaData -d 'authentication' > authentication-schema-export.sql
          exportServerSQLSchemaData -d 'friends' > friends-schema-export.sql
          exportServerSQLSchemaData -d 'geofences' > geofences-schema-export.sql
          exportServerSQLSchemaData -d 'polls' > polls-schema-export.sql
          exportServerSQLSchemaData -d 'users' > users-schema-export.sql
          exportServerSQLSchemaData -d 'verification' > verification-schema-export.sql
        else
          exportServerSQLSchemaData -d 'authentication' > authentication-schema-export.sql
          exportServerSQLSchemaData -d 'friends' > friends-schema-export.sql
          exportServerSQLSchemaData -d 'life_files' > life_files-schema-export.sql
          exportServerSQLSchemaData -d 'videos' > videos-schema-export.sql
          exportServerSQLSchemaData -d 'users' > users-schema-export.sql
          exportServerSQLSchemaData -d 'verification' > verification-schema-export.sql
        fi
        echo "[+] Divided data exported to ${outDirc}"
        ;;

      'import')
        # Only for reference
        # psql -d easyjobfill_main <export_file.sql>
        ;;

      'stop')
        echo '[+] Shutting down PostgreSQL server'
        ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "su - postgres -c \"/usr/lib/postgresql/${REMOTE_SERVER_POSTGRES_VERSION}/bin/pg_ctl -D ${REMOTE_SERVER_POSTGRES_DATA_DIR} -w stop\""
        ;;

      'start')
        echo '[+] Starting PostgreSQL server'
        ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "su - postgres -c \"/usr/lib/postgresql/${REMOTE_SERVER_POSTGRES_VERSION}/bin/pg_ctl -D ${REMOTE_SERVER_POSTGRES_DATA_DIR} -w start\""
        ;;

      'restart')
        $0 ${SCRIPT_OPTS} postgresql shutdown
        sleep .2
        $0 ${SCRIPT_OPTS} postgresql start
        ;;
        
      'execute' | 'exec')
        echo '[+] Executing PostgreSQL commands...'
        ssh -i "${REMOTE_SERVER_LOCAL_SSH_KEY_PATH}" "root@${SERVER_IP_ADDRESS}" "\
            psql -U postgres -d ${DATABASES_MAIN_DATABASE_NAME} -c 'select * from users.user_recruiter_subscription'; \
        "
        ;;

      *)
        echo "[+] remote-server-management.sh: action \"${1}\" not found" 1>&2
        ;;
    esac
    ;;

  *)
    echo "[+] remote-server-management.sh: component or action \"${1}\" not found" 1>&2
    ;;

esac
