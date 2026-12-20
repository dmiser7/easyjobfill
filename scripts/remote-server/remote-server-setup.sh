#!/usr/bin/env bash
# 
# File:
#     remote-server-setup.sh
# 
# Description:
#     The set up script for the remote server
# 

set -e

readonly CURRENTLY_USED_APP_NAME='easyjobfill' && \
readonly LINUX_USER_NAME='default' && \
readonly REMOTE_SERVER_DATA_DIR="/home/${LINUX_USER_NAME}/remote-server-data" && \
readonly WILDFLY_VERSION='17.0.1.Final' && \
export JBOSS_HOME='/opt/wildfly' && \
export POSTGRES_VERSION='15' && \
export POSTGRES_HOME='/var/lib/postgresql' && \
export PGDATA="${POSTGRES_HOME}/${POSTGRES_VERSION}/main" && \
readonly DATABASE_NAME="${CURRENTLY_USED_APP_NAME}_main" && \
readonly DATABASE_USER_ADMIN_NAME='admin' && \
readonly DATABASE_USER_PUBLIC_NAME="${CURRENTLY_USED_APP_NAME}_public" && \
readonly DATABASE_USER_PUBLIC_PASSWORD="${EJF_DB_PUBLIC_PASSWORD:-}"

# ===============================================
#   System set up
# ===============================================

groupadd "${LINUX_USER_NAME}" && \
useradd -m -d "/home/${LINUX_USER_NAME}" -s /bin/bash -g "${LINUX_USER_NAME}" \
        --no-log-init "${LINUX_USER_NAME}" && \
# Password for default user: iwbc5201mvhq
#passwd "${LINUX_USER_NAME}" && \
adduser "${LINUX_USER_NAME}" sudo && \
echo -e '\n[+] Updating system...\n' && \
sudo apt-get update && sudo apt-get -y upgrade && \
sudo apt-get -y install rsync && \
# Note: Do not manually create the /etc/postgresql directory as this will cause
#       postgresql set up to fail.
sudo mkdir -p "${POSTGRES_HOME}"

# ================== Troubleshoot can't ssh as user default ==================
# 
# Run the following as root user on the server:
#     cp -rp .ssh/ /home/default/; chown -R default: /home/default/.ssh
# 
# ================== ! Troubleshoot can't ssh as user default ==================

# ================== Manual actions ==================
# 
#  At this point, sync the remote server data directory.
#  Note: Some of the files will fail to sync. That's OK because they'll be added later.
#        Changing permissions to another user may also fail. This is also OK because
#        the sync function might be used after this set up script is run.
# 
#  If you have a PostgreSQL database storage volume, mount it to "/var/lib/postgresql" now.
# 
# ================== ! Manual actions ==================

sudo cat "${REMOTE_SERVER_DATA_DIR}/user/all/bashrc" >> /root/.bashrc && \
sudo cp -p "${REMOTE_SERVER_DATA_DIR}/user/all/bashrc" "/home/${LINUX_USER_NAME}/.bashrc" && \
sudo cp -p "${REMOTE_SERVER_DATA_DIR}/user/all/bashrc" "${POSTGRES_HOME}/.bashrc" && \
sudo cat "${REMOTE_SERVER_DATA_DIR}/user/root/bashrc" >> /root/.bashrc
sudo cp -p "${REMOTE_SERVER_DATA_DIR}/user/all/inputrc" /root/.inputrc && \
sudo cp -p "${REMOTE_SERVER_DATA_DIR}/user/all/inputrc" "/home/${LINUX_USER_NAME}/.inputrc" && \
sudo cp -p "${REMOTE_SERVER_DATA_DIR}/user/all/inputrc" "${POSTGRES_HOME}/.inputrc"

# ================== Manual action ==================
# 
#  End the SSH session and reconnect for bashrc and inputrc changes to take affect.
# 
# ================== ! Manual action ==================

# We need to give the server data directory public read access so that files within
# it can be accessed by WildFly or Postgres if need be.
chmod 755 "${REMOTE_SERVER_DATA_DIR}"

# Note: The system needs to be updated before and after GPG keys are imported.
# Install psmisc here for the "fuser" command.
sudo apt-get -y install psmisc tree htop ufw silversearcher-ag npm && \
sudo ufw allow 8080 && \
sudo ufw allow 2578 && \
sudo ufw allow 8443 && \
sudo ufw allow 80 && \
sudo ufw allow 443 && \
 # block port 3000 to disable http on the React JS server
sudo ufw deny 3000 && \
sudo systemctl enable ufw && \
sudo systemctl start ufw

# Log in as root is required for this for some reason (may have to test in the future)
#sudo echo -e "\n${CURRENTLY_USED_APP_NAME} ALL=(ALL) NOPASSWD:ALL" >>/etc/sudoers && \
sudo echo -e 'postgres ALL=(ALL) NOPASSWD:ALL' >>/etc/sudoers && \
sudo apt-get update

# ===============================================
# 
#   Install Wildfly
# 
# ===============================================

sudo apt-get install -y curl default-jdk && \
sudo groupadd -r wildfly && \
sudo useradd -r -g wildfly -d /opt/wildfly -s /bin/false wildfly && \
url="https://download.jboss.org/wildfly/${WILDFLY_VERSION}" && \
url+="/wildfly-${WILDFLY_VERSION}.tar.gz" && \
#https://download.jboss.org/wildfly/17.0.1.Final//wildfly-17.0.1.Final.tar.gz
curl -O "${url}" && \
sudo tar xf "wildfly-${WILDFLY_VERSION}.tar.gz" -C /opt/ && \
sudo chown -R "${LINUX_USER_NAME}": /opt/wildfly-"${WILDFLY_VERSION}" && \
rm "wildfly-${WILDFLY_VERSION}.tar.gz" && \
sudo ln -s "/opt/wildfly-${WILDFLY_VERSION}" /opt/wildfly

# Note that the owner of all wildfly files is the main server user.
sudo cp -p \
    "${REMOTE_SERVER_DATA_DIR}/application-components/wildfly/configurations/standalone.xml" \
    $JBOSS_HOME/standalone/configuration

# ============== Manual action ==============
# 
#   Add the following to the bottom of /opt/wildfly/bin/standalone.conf
# 
: <<'END'
#### USER:
# Note: Java version must match the Java version in Android for SSL to work.
JAVA_OPTS="$JAVA_OPTS -Duser.timezone=UTC"
END

# Also change the relative Java arguments to the following based on current server hardware specs:
# 
#     4GB ram server: -Xms128m -Xmx1024m -XX:MetaspaceSize=96M -XX:MaxMetaspaceSize=256m
#     6GB ram server: -Xms256m -Xmx2048m -XX:MetaspaceSize=96M -XX:MaxMetaspaceSize=256m
#     8GB ram server: -Xms512m -Xmx4096m -XX:MetaspaceSize=192M -XX:MaxMetaspaceSize=512m
# 
#     Default:
#         -Xms64m -Xmx512m -XX:MetaspaceSize=96M -XX:MaxMetaspaceSize=256m
#     Notes:
#         MetaspaceSize is the amount of space allowed before garbage collection is triggered.
# 
# ============== ! Manual action ==============

# Need to make the wildfly directory owned by user default in order to run it as user default.
sudo chown -R default $JBOSS_HOME

# To run:
#     su - default -c "/opt/wildfly/bin/standalone.sh -c standalone.xml"
# To stop:
#     sudo "$JBOSS_HOME"/bin/jboss-cli.sh --connect --command=:shutdown >/dev/null
#     fuser -k 8080/tcp && fuser -k 9990/tcp

# ===============================================
# 
#   Install PostgreSQL
# 
# ===============================================

# First, remove all pre-installed PostgreSQL packages as they cause problems.
# sudo apt-get -y --purge remove postgresql postgresql-client \
#         postgresql-client-common postgresql-common

# Add the PostgreSQL respository to sources list.
#echo 'deb http://apt.postgresql.org/pub/repos/apt bionic-pgdg main' >> \
#    /etc/apt/sources.list

# Import the GPG keys.
#curl -s http://apt.postgresql.org/pub/repos/apt/ACCC4CF8.asc | apt-key add -

# Install PostgreSQL and PostGIS
# postgres password: 92iuhf82khl
sudo apt-get update && sudo apt-get -y upgrade && \
sudo apt-get install -y postgresql #&& \
# sudo apt-get install -y python python3-pip && \
# sudo passwd postgres

# Need to change ownership access of POSTGRES_HOME as it was created at the
# start of this script.
sudo chown -R postgres: "$POSTGRES_HOME"

# Need to use this updated pg_hba.conf because otherwise the server throws a
# PostgreSQL error saying that password authentication is required.
sudo cp -rp \
    "${REMOTE_SERVER_DATA_DIR}/application-components/postgresql/pg_hba.conf" \
    "/etc/postgresql/${POSTGRES_VERSION}/main/" && \
sudo chown -R postgres: "/etc/postgresql/${POSTGRES_VERSION}/main/"

sudo systemctl start postgresql

#############################################
# 
# NOTICE:
#   After you log in as postgres, copy the readonly variables at the top and paste them
#   into the terminal and run them before you execute the commands below.
# 
#   It is recommended to run the remaining steps manually as user "postgres".
# 
#############################################

exec su - postgres <<EOF

# Note: The minimum time for Postgres to start on a midgrade computer is 12
# seconds.
(sleep 15

createdb template_main -E UTF-8 && \
psql -d template_main -c 'CREATE EXTENSION pgcrypto'

createuser "${DATABASE_USER_ADMIN_NAME}" --createrole --createdb && \
psql -c "CREATE USER ${DATABASE_USER_PUBLIC_NAME} IN GROUP ${DATABASE_USER_ADMIN_NAME}" && \
# Create a user for the main system user so he can log into Postgres.
createuser "${LINUX_USER_NAME}" --createrole --createdb

# Note: If importing the database, skip the set up scripts below and run the
#       following before importing the database:
#       createdb "${DATABASE_NAME}" --template='template_main'

"${POSTGRES_HOME}/user-postgresql-setup" "${DATABASE_NAME}" \
        "${DATABASE_USER_PUBLIC_NAME}" "${DATABASE_USER_PUBLIC_PASSWORD}" "${POSTGRES_HOME}/user-postgresql" && \
\
rm -Rf "${POSTGRES_HOME}/user-postgresql" "${POSTGRES_HOME}/user-postgresql-base-setup" \
        "${POSTGRES_HOME}/user-postgresql-setup"

) &

# ============== Manual action ==============
# 
#   Update /etc/postgresql/${POSTGRES_VERSION}/main/postgresql.conf by changing
#   the value of listen_addresses to '*'.
# 
# ============== ! Manual action ==============

# Copy postgresql.conf to /var/lib/postgresql/${POSTGRES_VERSION}/main/postgresql.conf as the
# pg_start command requires it, and there doesn't seem to be an option to set the conf file.
cp /etc/postgresql/${POSTGRES_VERSION}/main/postgresql.conf \
        /var/lib/postgresql/${POSTGRES_VERSION}/main/postgresql.conf && \
sleep .5 && \
# Must create directory /var/lib/postgresql/${POSTGRES_VERSION}/main/conf.d for pg_start to work.
mkdir -p /var/lib/postgresql/${POSTGRES_VERSION}/main/conf.d && \
sleep .5 && \
# Sometimes the PostgreSQL server will not start because it thinks it has already ran,
# so we stop it first to clear any data.
/usr/lib/postgresql/${POSTGRES_VERSION}/bin/pg_ctl -D $PGDATA -w stop && \
# Disable the PostgreSQL service so it doesn't mess with the pg_ctl manual stop and
# start processes.
sleep .2 && \
sudo systemctl stop postgresql && \
sudo systemctl disable postgresql && \
sleep .2 && \
/usr/lib/postgresql/${POSTGRES_VERSION}/bin/pg_ctl -D $PGDATA -w start
sleep .2 && \
# Note: Systemctl Postgresql and the Postgresql server seem to run somewhat separately,
#       so we restart the systemctl Postgresql server just to ensure changes take place.
#       Then stop the sysctemctl instance as this seems to be a separate instance.
sudo systemctl start postgresql && \
sleep .4 && \
sudo systemctl stop postgresql

EOF

# ===============================================
# 
#   Install Nginx
# 
# ===============================================

sudo apt-get install -y nginx

# Note that the owner of all wildfly files is the main server user.
sudo cp -rp \
    "${REMOTE_SERVER_DATA_DIR}/application-components/nginx/nginx.conf" \
    "${REMOTE_SERVER_DATA_DIR}/application-components/nginx/ssl" \
    /etc/nginx && \
sudo nginx -s reload

# ===============================================
# 
#   Configure system
# 
# ===============================================

sudo crontab "${REMOTE_SERVER_DATA_DIR}/user/root/crontab" && \
sudo apt-get clean

# ===============================================
# 
#   How to get the apps full running
# 
# ===============================================

# Note: Both the backend application and the website run on the same server.
# 
# First, start the backend application server but running
#     scripts/remote-server/remote-server-management.sh wild start
# 
# Next, deploy the backend application by running
#     scripts/remote-server/remote-server-management.sh wild deploy
# 
# Finally, check if the backend application is running by running
#     curl -X POST --header "Content-Type: application/json" 'https://easyjobfill.com/api/users/mikejones35/employee/log_in?userPassword=winter'
# 
# Next, start the website application by cding to the website app directory and running
# the following:
#     nohup npm run dev >>/home/default/easyjobfill-website/log.txt &
# The website should be accessible via https://easyjobfill.com.
# 
# The mobile app should be working automatically as it makes request to the backend
# application.
# 
