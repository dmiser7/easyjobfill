#!/usr/bin/env bash
# 
# File:
#   website-server.js
# 
# Description:
#   The website server
# 

readonly HERE="$(dirname "${0}")"
source "${HERE}/../constants"

if [ $# -lt 1 ]; then
  echo 'website-server.sh: action required' 1>&2
  exit 1
fi

# ========================================================
#   Process the action
# ========================================================

cd "${PROJECT_WEBSITE_DIRECTORY}"

case "${1}" in
  'start')
    if iswindopen "${LOCAL_WEBSITE_SERVER_WINDOW_TITLE}"; then
      echo '[+] website-server.sh: server already running; use "restart" instead'
      exit
    fi
    npmCommandArgs='dev'
    #npmCommandArgs='dev-with-expressjs-server'
    newterm --fs 14 -q --geometry "${LOCAL_WEBSITE_SERVER_WINDOW_GEOMETRY}" -t "${LOCAL_WEBSITE_SERVER_WINDOW_TITLE}" \
        "cd ${PROJECT_WEBSITE_DIRECTORY} && npm run ${npmCommandArgs}"
    sleep .2
    wind minimize "${LOCAL_WEBSITE_SERVER_WINDOW_TITLE}"
    ;;
  'stop')
    windId="$(xdotool search --name "${LOCAL_WEBSITE_SERVER_WINDOW_TITLE}")"
    if [ -n "${windId}" ]; then
      xdotool windowactivate "${windId}"
      xte 'usleep 200000' 'keydown Control_L' 'key c' 'keyup Control_L'
      sleep 1.5;
      xdotool windowclose "${windId}"
    fi
    # sudo kill -9 $(ps aux | grep -- 'node /usr/bin/expo start' | awk '{print $2}')
    ;;
  'restart' | 'res')
    "${0}" stop
    sleep .5
    "${0}" start
    ;;
  *)
    echo "website-server.sh: action \"${1}\" does not exist" 1>&2
    ;;
esac

