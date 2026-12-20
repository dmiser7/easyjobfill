#!/usr/bin/env bash
# 
# File:
#     restart-wildfly-server.sh
# 

readonly WILDFLY_HOME_DIR='/opt/wildfly'
readonly WILDFLY_SSL_PORT=8443

${WILDFLY_HOME_DIR}/bin/jboss-cli.sh --connect command=:shutdown
sleep 1.6
# Run the kill command in case the server is still running for any reason.
kill -9 "$(fuser ${WILDFLY_SSL_PORT}/tcp 2>/dev/null | tr -d '[:space:]')"

nohup su - default -c "/opt/wildfly/bin/standalone.sh -c standalone.xml" &>/dev/null &


# Alternative command for simply reloading WildFly (without shutting it down):
#     /opt/wildfly/bin/jboss-cli.sh --connect --command=:reload
