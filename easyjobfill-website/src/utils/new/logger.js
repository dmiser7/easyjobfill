/**
 * File:
 *     logger.js
 *
 * Description:
 *     The logger
 */

import { AppConstants } from 'src/constants';
import Logger from 'src/utils/new/logger';

const CONSOLE_COLOR_RESET = '\x1b[0m';
const CONSOLE_COLOR_RED = '\x1b[31m';
const CONSOLE_COLOR_GREEN = '\x1b[32m';
const CONSOLE_COLOR_YELLOW = '\x1b[33m';
const CONSOLE_COLOR_BLUE = '\x1b[34m';
const CONSOLE_COLOR_CYAN = '\x1b[36m';
const CONSOLE_COLOR_MAGENTA = '\x1b[35m';
const CONSOLE_COLOR_WHITE = '\x1b[37m';

const LogLevel = Object.freeze({
  TRACE: { value: 'TRACE', color: CONSOLE_COLOR_CYAN },
  DEBUG: { value: 'DEBUG', color: CONSOLE_COLOR_GREEN },
  INFO: { value: 'INFO', color: CONSOLE_COLOR_RESET },
  WARN: { value: 'WARN', color: CONSOLE_COLOR_YELLOW },
  ERROR: { value: 'ERROR', color: CONSOLE_COLOR_RED },
});

/**
 * Pad a number with leading zeros.
 */
function padLeadingZeros(num, size) {
  var s = num + '';
  while (s.length < size) s = '0' + s;
  return s;
}

/**
 * Get the log header.
 * @param {Number} logLevel  The log level
 * @return {String} The log header
 */
function getLogHeader(logLevel, tag) {
  const currDate = new Date();
  const currDateStrn =
    padLeadingZeros(currDate.getFullYear(), 4) +
    '-' +
    padLeadingZeros(currDate.getMonth() + 1, 2) +
    '-' +
    padLeadingZeros(currDate.getDate(), 2) +
    'T' +
    currDate.getHours() +
    ':' +
    currDate.getMinutes() +
    ':' +
    currDate.getSeconds() +
    '.' +
    currDate.getMilliseconds();
  return currDateStrn + ' ' + logLevel.value + ' [' + tag + '] ';
}

/**
 * Log trace.
 * @param {String} tag      The log tag
 * @param {String} message  The log message
 */
function logTrace(tag, message) {
  if (AppConstants.Configurations.ENABLE_LOGGING) {
    let logHeader = getLogHeader(LogLevel.TRACE, tag);
    console.log(LogLevel.TRACE.color + logHeader + message + CONSOLE_COLOR_RESET);
  }
}

/**
 * Log debug.
 * @param {String} tag      The log tag
 * @param {String} message  The log message
 */
function logDebug(tag, message) {
  if (AppConstants.Configurations.ENABLE_LOGGING) {
    let logHeader = getLogHeader(LogLevel.DEBUG, tag);
    console.log(LogLevel.DEBUG.color + logHeader + message + CONSOLE_COLOR_RESET);
  }
}

/**
 * Log info.
 * @param {String} tag      The log tag
 * @param {String} message  The log message
 */
function logInfo(tag, message) {
  if (AppConstants.Configurations.ENABLE_LOGGING) {
    let logHeader = getLogHeader(LogLevel.INFO, tag);
    console.log(LogLevel.INFO.color + logHeader + message + CONSOLE_COLOR_RESET);
  }
}

/**
 * Log warn.
 * @param {String} tag      The log tag
 * @param {String} message  The log message
 */
function logWarn(tag, message) {
  if (AppConstants.Configurations.ENABLE_LOGGING) {
    let logHeader = getLogHeader(LogLevel.WARN, tag);
    console.log(LogLevel.WARN.color + logHeader + message + CONSOLE_COLOR_RESET);
  }
}

/**
 * Log error.
 * @param {String} tag      The log tag
 * @param {String} message  The log message
 */
function logError(tag, message) {
  if (AppConstants.Configurations.ENABLE_LOGGING) {
    let logHeader = getLogHeader(LogLevel.ERROR, tag);
    console.log(LogLevel.ERROR.color + logHeader + message + CONSOLE_COLOR_RESET);
  }
}

module.exports = {
  logTrace,
  logDebug,
  logInfo,
  logWarn,
  logError,
};
