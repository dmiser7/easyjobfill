/*
 * File:
 *     development-constants.js
 *
 * Description:
 *     Development constants
 */

export default {
  /**
   * Whether or not to enable development mode
   * This enables the following features:
   *   -All variables defined in this file.
   *   -Shows build number
   *   -redux-immutable-state-invariant to catch illegal state modifications
   */
  ENABLE_DEVELOPMENT_MODE: false,

  SHOW_BUILD_NUMBER: true,
  /**
   * Disable asking for location permission for faster development.
   * Note: This must NOT be disabled if testing BLE.
   */
  DISABLE_ASKING_FOR_LOCATION_PERMISSION: false,

  HTTP_USE_MOCK_REQUEST_DATA: false,
  HTTP_MOCK_REQUEST_DELAY_TIME_MS: 0,
  //USE_MOCK_LOCATION: true,
  //USE_MOCK_LOCATION: { 'lat': 39.9612, 'lng': -82.9988 },
  ENABLE_TEST_NO_INTERNET_CONNECTION: false,

  /**
   * Whether or not to automatically log in
   */
  STATE_AUTO_LOG_IN: false,

  /**
   * Whether or not to automatically open the Add or Job screen
   */
  STATE_AUTO_OPEN_JOB_SCREEN: false,
  STATE_AUTO_OPEN_JOB_SCREEN_JOB_ID: 8474612581,
};
