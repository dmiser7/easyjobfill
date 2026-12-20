#!/usr/bin/env bash
# 
# File:
#     checkifwebserverisrunning.sh
# 
# Description:
#     Script to check if the website server is running and restart it if it's not
# 

readonly CONFIG_APP_SAVED_LOGS_DIRECTORY='/home/default/app-saved-logs'
readonly CONFIG_APP_SAVED_LOGS_WEBSITE_LOGS_DIRECTORY="${CONFIG_APP_SAVED_LOGS_DIRECTORY}/website-logs"

cd /home/default/easyjobfill-website

psAuxOutput="$(ps aux | grep 'npm run dev' | grep -v 'grep')"

if [ "$(echo "${psAuxOutput}" | sed '/^\s*$/d' | wc -l)" -lt 1 ]; then
    if [ ! -d "${CONFIG_APP_SAVED_LOGS_WEBSITE_LOGS_DIRECTORY}" ]; then
        mkdir -p "${CONFIG_APP_SAVED_LOGS_WEBSITE_LOGS_DIRECTORY}"
    fi
    currDate="$(date +"%m.%d.%y_%H-%M-%S")"
    echo "Restarting NextJS server on ${currDate}" > "${CONFIG_APP_SAVED_LOGS_WEBSITE_LOGS_DIRECTORY}/log-${currDate}.txt"

    /home/default/remote-server-data/scripts/killproconport 3000
    sleep 1
    # For some reason, there are still several "/usr/bin/node" processes running after
    # killing the process on the given port, and those "/usr/bin/node" processes use up
    # a lot of memory, so we must kill them.
    /home/default/remote-server-data/scripts/kill-all-node-js-processes.sh
    sleep 1
    currentDate="$(date +"%Y-%m-%d_%H-%M-%S")"
    nohup npm run dev &> "/home/default/easyjobfill-website/log-${currentDate}.txt" &
fi
