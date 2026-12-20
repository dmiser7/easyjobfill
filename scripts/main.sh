#!/usr/bin/env bash
# 
# File:
#     main.sh
# 
# Description:
#     The project management script
# 

readonly HERE="$(dirname "${0}")"
source "${HERE}/constants"
readonly APP_DEVELOPMENT_CONSTANTS_FILE="${PROJECT_APP_DIRECTORY}/src/constants/DevelopmentConstants.js"
readonly APP_LOG_PACKAGE="${APP_PACKAGE_NAME}"

if [ $# -lt 1 ]; then
  echo '[+] main.sh: invalid number of arguments; see help' 1>&2
  exit 1
elif [ $# -lt 2 ]; then
  COMPONENT="${1}"
  ACTION=''
  shift 1
else
  COMPONENT="${1}"
  if [ $# -ge 3 ]; then
    argOpt="${3}"
  else
    argOpt="${2}"
  fi
  if [[ "${argOpt}" = '-'* ]]; then
    # This method allows for only 1 option.
    ACTION=''
    if [ $# -ge 3 ]; then
      ACTION="${2}"
      shift 2 # Must be place before getopts
    else
      shift 1 # Must be place before getopts
    fi

    getopts :ldp OPT
    ACTION_OPT="-$OPT"
    shift $((OPTIND-1))
    unset OPT OPTIND

    if [ $# -ge 1 ]; then
      ACTION="${1}"
      shift 1
    fi
  else
    ACTION="${2}"
    shift 2
  fi
fi

# ========================================================
#   Utility functions
# ========================================================

# Update the backend constants file to the give value.
updateBackendConstantsFile() {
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

  netwIpAddr="$(getnetworkipaddress)"
  netwIpAddr="$(echo ${netwIpAddr} | cut -d ' ' -f1)"
  if [ -n "${netwIpAddr}" ] && [[ "${netwIpAddr}" =~ ^[0-9]{1,3}.[0-9]{1,3}.[0-9]{1,3}.* ]]; then
    sedRegx="s/\(.*static final String LOCAL_SERVER_IP_ADDRESS = \"\)\(.*\)\";\(.*\)/\1${netwIpAddr}\3\";/"
    sed -i "${sedRegx}" "${constantsFile}"
  fi
}

function rerunAppIfReactNativeServerPaused() {
  # If the React Native server has "hung", then the app likely hasn't
  # reloaded and we need to rerun the app.
  sleep 2
  # Note: For some reason, in a bacground task, the top command process
  #       names are truncated, so we must grep against "qemu" instead of
  #       "qemu-system-x8".
  andrEmulCpuUsage="$(top -b -d1 -n1 | head -30 | grep 'qemu' | awk '{print $9}')"
  if ( [ -n "$andrEmulCpuUsage" ] && (( $(echo "${andrEmulCpuUsage} < 0" | bc -l) )) ); then
    "${0}" app run
  fi
}

# ========================================================
#   Run the action
# ========================================================

case "${COMPONENT}" in
  'app')
    cd "${PROJECT_APP_DIRECTORY}"
    case "${ACTION}" in
      'setup')
          USE_EMULATOR=f

          cd "${PROJECT_APP_DIRECTORY}"

          # Tether the mobile device; required to connect to the local Expo server.
          adb -d shell svc usb setFunctions rndis
          # Disable auto-rotate to make it easier to develop
          adb -d shell content insert --uri content://settings/system --bind name:s:accelerometer_rotation --bind value:i:0

          sleep 8
          ${0} app update-network-ip-addresses

          ${0} backend deploy
          nohup "${PROJECT_SCRIPTS_DIRECTORY}/local-servers/wildfly-server.sh" restart &>/dev/null &
          if test $(wmctrl -l | grep "${LOCAL_EXPO_SERVER_WINDOW_TITLE}" 2>&1 | wc -l) -eq 0; then
            "${PROJECT_SCRIPTS_DIRECTORY}/local-servers/expo-server.sh" restart
          fi

          sleep 3
          if [ "${USE_EMULATOR}" = 't' ]; then
            if test $(wmctrl -l | grep 'Android Emulator -' 2>&1 | wc -l) -eq 0; then
              runandroidemulator
              # sleepTime=6s
              sleepTime=14s # When cold booting Android emulator; dell laptop: 25s
              (sleep "${sleepTime}" && ${0} app run &)
            fi
          else
            (${0} app run &)
          fi

          if test $(wmctrl -lx | grep 'subl.Subl3' 2>&1 | wc -l) -eq 0; then
            subl
          fi
          ;;
      'clear')
          adb -e shell pm clear "${APP_PACKAGE_NAME}" >/dev/null
          adb -d shell pm clear "${APP_PACKAGE_NAME}" >/dev/null
          ;;
      'run')
          (${0} app clear &)
          sublimetextsavefile
          wmctrl -a "${LOCAL_EXPO_SERVER_WINDOW_TITLE}"
          sleep .1
          xte 'key a'
          # wmctrl -a 'Android Emulator'
          wmctrl -a 'IN2013'
          ;;
      'clear-run' | 'crun' | 'cr' | '')
          $0 app clear
          sleep .25
          $0 app run
          ;;
      'refresh')
          (wind activate "${LOCAL_EXPO_SERVER_WINDOW_TITLE}" && sleep .25 && xte 'key r' &)
          ;;
      'reload')
          sublimetextsavefile
          #wind minimize active
          #adb shell pm clear 'host.exp.exponent' >/dev/null
          wmctrl -a "react-native-server"
          sleep .1
          xte 'key r'
          # sleep .15
          # wind minimize active
          # wmctrl -a 'Android Emulator'
          
          # rerunAppIfReactNativeServerPaused

          # sleep 7
          # ${0} app ev-click-scan-ble
          ;;
      'update-network-ip-addresses' | 'update-ip-addresses')
          # Note: If you have two network ethernet interfaces connected to the internet
          #       (one of which is the thethered mobile device), and 2 network IP
          #       addresses (as returned by "ip route list"), the address at the bottom
          #       of the "ip route list" output is the one to use (this is currently the
          #       one returned by "getnetworkipaddress").
          sed -i "s/\(http:\/\/\)[0-9.]\+\(:8080\)/\1$(getnetworkipaddress)\2/" \
              "${PROJECT_APP_DIRECTORY}/src/rest-api/rest-api-constants.js"
          ;;
      'eas-build-android-preview')
          sed -i 's/DEVELOPMENT_MODE: .*$/DEVELOPMENT_MODE: false,/' "${PROJECT_APP_DIRECTORY}/src/constants/development-constants.js"
          /usr/local/bin/eas build -p android --profile preview
          ;;
      'eas-build-android-production')
          sed -i 's/DEVELOPMENT_MODE: .*$/DEVELOPMENT_MODE: false,/' "${PROJECT_APP_DIRECTORY}/src/constants/development-constants.js"
          /usr/local/bin/eas build -p android --profile production
          ;;
      'eas-build-ios-preview')
          # This is often necessary to fix errors caused by Expo's integration with Apple.
          sudo npm install -g eas-cli
          sed -i 's/DEVELOPMENT_MODE: .*$/DEVELOPMENT_MODE: false,/' "${PROJECT_APP_DIRECTORY}/src/constants/development-constants.js"
          (sleep 3 && xte 'key Y' &)
          (sleep 4 && xte 'key Return' &)
          /usr/local/bin/eas build -p ios --profile preview
          ;;
      'eas-build-ios-production')
          sudo npm install -g eas-cli
          sed -i 's/DEVELOPMENT_MODE: .*$/DEVELOPMENT_MODE: false,/' "${PROJECT_APP_DIRECTORY}/src/constants/development-constants.js"
          (sleep 3 && xte 'key Y' &)
          (sleep 4 && xte 'key Return' &)
          /usr/local/bin/eas build -p ios --profile production
          ;;
      'eas-android-submit')
          /usr/local/bin/eas submit -p android
          ;;
      'eas-ios-submit')
          /usr/local/bin/eas submit -p ios
          ;;
      'click')
        case "${1}" in
          'set-active-button')
            m tap '800 950;'
            ;;
        esac
        ;;
      'log')
        if [[ "$#" -eq 0 || "${1}" = 'new' ]]; then
          windName='logcat-all'
          windLoc='100,100,1100,850'
        else
          windName='logcat-other'
          windLoc='30,150,1100,850'
        fi
        if iswindopen "${windName}" && [ ! "${1}" = 'new' ]; then
          wmctrl -a "${windName}"
        else
          wmctrl -c "${windName}"
          wmctrl -c "${windName}-emulator"
          if [ "${windName}" = 'logcat-other' ]; then
            if [ "${1}" = 'all' ]; then
              cmd="sleep .2; pidcat -d"
            else
              cmd="adb -d logcat -s \"${1}\""
            fi
          else
            #cmd="adb logcat | grep -F \"`adb shell ps | grep ${APP_LOG_PACKAGE} | tr -s [:space:] ' ' | cut -d' ' -f2`\""
            # For standalone app
            #cmd="sleep .2; pidcat -d ${APP_PACKAGE_NAME}"
            # For Expo app
            cmd="sleep .2; pidcat -d ${APP_LOG_PACKAGE}"
            # For Expo app - log to file
            #cmd="adb logcat ${APP_LOG_PACKAGE} >~/output.txt"
          fi
          adb logcat -c
          newterm -g '100x44+120+100' -t "${windName}" "${cmd}"
          
          if [ "${OPEN_EMULATOR_LOG}" = 'true' ]; then
            newterm -g '100x44+120+100' -t "${windName}-emulator" \
                  "sleep .2; pidcat -e ${APP_PACKAGE_NAME}"
            sleep .2
            wmctrl -r "${windName}" -e 0,"${windLoc}"
          fi
        fi
        ;;
      'uninstall')
        adb uninstall "${APP_PACKAGE_NAME}"
        ;;
      'dev-auto-login' | 'dal')
        baseRegex='.*export const STATE_AUTO_LOG_IN =.*'
        currValue="$(sed -n "s/${baseRegex}\(true\|false\)\(.*\)/\1/p" "${DEVELOPMENT_constants_FILE}")"
        if [ "${currValue}" = 'true' ]; then
          sed -i "s/\(${baseRegex}\)\(true\|false\)\(.*\)/\1false\3/" "${DEVELOPMENT_constants_FILE}"
        else
          sed -i "s/\(${baseRegex}\)\(true\|false\)\(.*\)/\1true\3/" "${DEVELOPMENT_constants_FILE}"
        fi
        ;;
      *)
        echo "main.sh: action \"${ACTION}\" for component ${COMPONENT} does not exist" 1>&2
        ;;
    esac
    ;;
  'website')
    cd "${PROJECT_WEBSITE_DIRECTORY}"
    case "${ACTION}" in
      'setup')
        ${0} backend deploy
        subl "${PROJECT_WEBSITE_DIRECTORY}/src/constants/development-constants.js"
        (sleep 3 && nohup "${PROJECT_SCRIPTS_DIRECTORY}/local-servers/wildfly-server.sh" restart &>/dev/null &)
        (sleep 6 && nohup "${PROJECT_SCRIPTS_DIRECTORY}/local-servers/website-server.sh" restart &>/dev/null &)
        (sleep 10 && firefox -P default-esr 'http://localhost:3000/auth/login' &)
        ;;
      *)
        echo "main.sh: action \"${ACTION}\" for component ${COMPONENT} does not exist" 1>&2
        ;;
    esac
    ;;
  'backend')
    cd "${PROJECT_BACKEND_DIRECTORY}"

    case "${ACTION}" in
      'build' | 'b')
        if [ -n "${ACTION_OPT}" ]; then
          updateBackendConstantsFile ${ACTION_OPT}
        fi

        ./gradlew build
        ;;
      'deploy' | 'dep' | 'd' | '')
        #saveintellijfile
        #wind minimize active
        "${0}" backend ${ACTION_OPT} build
        if [ "$?" = 1 ]; then
          notify-send --expire-time=4000 'Build failed'
          exit 1
        else
          echo -e '[+] deploying jar...'
          "${PROJECT_SCRIPTS_DIRECTORY}/util/wildflyutils" deploy "${PROJECT_BACKEND_DIRECTORY}/build/libs/${PROJECT_BACKEND_MODULE_EAR_FILE_NAME}"
          # sleep 7
          # # wmctrl -a 'dev server'
          # wmctrl -a '@localhost:'
          # if [ -n "${1}" ]; then
          #   "${HERE}"/rest.sh "${@}"
          # fi
        fi
        ;;
      *)
        echo "[+] main.sh: action \"${ACTION}\" for component ${COMPONENT} does not exist" 1>&2
        ;;
    esac
    ;;
  'postgresql' | 'post')
    case "${ACTION}" in
      'start')
        if ! systemctl is-active postgresql.service >/dev/null; then
          sudo systemctl start postgresql.service
        fi
        ;;
      'setup')
        "${HERE}/application-setup/postgresql-setup" -d "${DATABASES_MAIN_DATABASE_NAME}" \
              "${DATABASES_USER_PUBLIC}" "${DATABASES_USER_PUBLIC_PASSWORD}" "${PROJECT_POSTGRESQL_DIRECTORY}"
        ;;
    esac
    ;;
esac

