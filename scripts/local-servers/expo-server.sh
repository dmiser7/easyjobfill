readonly HERE="$(dirname "${0}")"
source "${HERE}/../constants"

if [ $# -lt 1 ]; then
  echo 'expo-server.sh: action required' 1>&2
  exit 1
fi

# ========================================================
#   Process the action
# ========================================================

cd "${PROJECT_APP_DIRECTORY}"

case "${1}" in
  'start')
    if iswindopen "${LOCAL_EXPO_SERVER_WINDOW_TITLE}"; then
      echo '[+] expo-server.sh: server already running; use "restart" instead'
      exit
    fi

    # We run the app update-network-ip-addresses command here just in case we
    # restart the Expo server without running the entire app setup command,
    # allowing all necessary IP address to be updated to allow the app to function
    # correctly.
    "${PROJECT_SCRIPTS_DIRECTORY}/main.sh" app update-network-ip-addresses

    export REACT_NATIVE_PACKAGER_HOSTNAME=$(getnetworkipaddress)
    newterm --fs 14 -q --geometry "${LOCAL_EXPO_SERVER_WINDOW_GEOMETRY}" -t "${LOCAL_EXPO_SERVER_WINDOW_TITLE}" \
        "cd ${PROJECT_APP_DIRECTORY} && npx expo start --clear --localhost"
    sleep .2
    wind minimize "${LOCAL_EXPO_SERVER_WINDOW_TITLE}"
    ;;
  'stop')
    windId="$(xdotool search --name "${LOCAL_EXPO_SERVER_WINDOW_TITLE}")"
    if [ -n "${windId}" ]; then
      xdotool windowactivate "${windId}"
      xte 'usleep 200000' 'keydown Control_L' 'key c' 'keyup Control_L'
      sleep 3;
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
    echo "expo-server.sh: action \"${1}\" does not exist" 1>&2
    ;;
esac

