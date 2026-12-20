#!/usr/bin/env bash
# 
# File:
#   wildfly-server.sh
# 
# Description:
#   The development server management script
# 

readonly HERE="$(dirname "${0}")"
source "${HERE}/../constants"

isServerRunning() {
  if sudo "$JBOSS_HOME"/bin/jboss-cli.sh --connect \
      ':read-attribute(name=server-state)' | grep -q 'success'; then
    return 0
  fi
  return 1
}

# ========================================================
#   Process the action
# ========================================================

case "${1}" in
  'start')
    if iswindopen 'dev server'; then
      echo '[+] wildfly-server.sh: server already running; use "restart" instead'
      exit
    fi
    "${HERE}/../main.sh" postgresql start
    sleep 3
    width=170; x=120; y=80
    newterm -q --geometry "${width}x47+${x}+${y}" --fs 12 --title 'dev server' "sudo $JBOSS_HOME/bin/standalone.sh -c standalone.xml"
    sleep .2
    windId="$(xdotool search --name 'dev server')"
    if [ -n "${windId}" ]; then
      xdotool windowminimize "${windId}"
    fi
    ;;
  'stop' | 'st')
    if iswindopen 'dev server'; then
      sudo "$JBOSS_HOME"/bin/jboss-cli.sh --connect --command=:shutdown >/dev/null
      wind close 'dev server'
      fuser -k 8080/tcp
      fuser -k 9990/tcp
    fi
    ;;
  'restart' | 'res' | 'r' | '')
    if iswindopen 'dev server'; then
      "${0}" stop &
      wait %1
    fi
    "${0}" start
    ;;
  'restart-live' | 'rl')
    "${HERE}"/../util/wildflyutils reload
    ;;
  *)
    echo "[+] wildfly-server.sh: action \"${1}\" does not exist" 1>&2
    ;;
esac

