/*
* File:
*     screen-utils.js
* 
* Description:
*     Screen utilities
*/

import { Alert, Dimensions } from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import ReducerActions from '../../database/actions/reducer-actions';
import ReduxStore from '../../database/redux-store';
import { RestApiConstants } from '../../rest-api';
import * as EjfApi from '../../rest-api/easyjobfill-api';
import * as AppUtils from '../../utils/app-utils';
import { LocationUtils } from '../../utils';
import { AppDimens } from '../constants';

const SCREEN_WIDTH = Dimensions.get('window').width;
const IS_LARGE_2_SCREEN = SCREEN_WIDTH >= 810;
const IS_LARGE_SCREEN = SCREEN_WIDTH >= 610;
const IS_REGULAR_SCREEN = SCREEN_WIDTH >= 400;
const IS_SMALL_SCREEN = SCREEN_WIDTH >= 306;
const IS_SMALL_2_SCREEN = SCREEN_WIDTH >= 270;

/**
* Get the list items for the header settings list dialog.
* @param {Object} props                   The component's props
* @param {Function} setShowSettingsDialog The component's setShowSettingsDialog
*                                         function
*/
export function getHeaderSettingsListDialogLogOutListItems(props, setShowSettingsDialog) {
    return [
        {
            key: 'accountSettings',
            label: 'Account Settings',
            svgName: '',
            onPress: () => {
                setShowSettingsDialog(false);
                props.navigation.navigate('AccountSettings');
            }
        },
        {
            key: 'logOut',
            label: 'Log Out',
            svgName: 'IconSignOutBlack',
            onPress: () => {
                setShowSettingsDialog(false);
                Alert.alert(null, 'Are you sure you want to log out?',
                    [ {
                        text: 'Cancel'
                        },
                        {
                        text: 'Log Out', onPress: () => {
                            AppUtils.logOutUser(props);
                        }
                    } ],
                    { cancelable: true }
                );
            }
        },
        // {
        //     key: 'showMyLocation',
        //     label: 'Show my location',
        //     svgName: 'EjfNavigateRightBlue',
        //     onPress: async () => {
        //         try {
        //             let getLoctResl = await LocationUtils.getLocation();
        //             let latitude = getLoctResl.coords.latitude;
        //             let longitude = getLoctResl.coords.longitude;
        //             let accuracy = getLoctResl.coords.accuracy;
        //             Alert.alert('Your location',
        //                 'Latitude: ' + latitude +
        //                 '\nLongitude: ' + longitude +
        //                 '\nAccuracy: ' + accuracy + 'm',
        //                 [ { text: 'OK' } ],
        //                 { cancelable: true }
        //             );
        //         } catch (error) {
        //             console.log(error);
        //         }
        //     }
        // },
        // {
        //   key: 'getScreenDimension',
        //   label: 'Get Screen Dimensions',
        //   svgName: 'EjfNavigateRightBlue',
        //   onPress: () => {
        //     setShowSettingsDialog(false);
        //     Alert.alert('Screen dimensions',
        //       'Width: ' + Dimensions.get('window').width.toFixed(2).toString() +
        //           '\nHeight: ' +
        //               Dimensions.get('window').height.toFixed(2).toString(),
        //       [ { text: 'OK' } ],
        //       { cancelable: true }
        //     );
        //   }
        // },
        {
            key: 'cancel',
            label: 'Cancel',
            onPress: () => {
                setShowSettingsDialog(false);
            }
        },
    ];
};

/**
* Get user job shift access.
* @param {Object} ejfAuthenticateRequestData The SOP authenticate request data
* @param {Object} jobShift The job shift to check against
*/
export function getUserJobShiftAccessRole(ejfAuthenticateRequestData, jobShift) {
    let userAccessRole = ejfAuthenticateRequestData.role;
    if (ejfAuthenticateRequestData.primary_account_type > 60) {
        userAccessRole = jobShift.access_role;
    }
    return userAccessRole;
}

/**
* Get the second row list text of a Job item.
* @param {Object} jobShift The Job
*/
export function getJobShiftItemSecondRowListText(jobShift) {
    let rowTwoText = '';
    switch (jobShift.job_shift_type) {
        case '1':
            if (jobShift.destination != null && jobShift.destination !== '') {
                rowTwoText += 'Destination: ' + jobShift.destination + '  ';
            }
            if (jobShift.mix_design != null) {
                rowTwoText += 'Mix: ' + jobShift.mix_design + '  ';
            }
            if (jobShift.cost_code != null) {
                rowTwoText += 'Cost code: ' + jobShift.cost_code + '  ';
            }
            break;
        case '2':
            if (jobShift.material_name == null) {
                rowTwoText += 'Material haul  ';
            } else {
                rowTwoText += 'Material haul: ' + jobShift.material_name + '  ';
            }
            break;
        default:
            rowTwoText = '';
            break;
    }
    rowTwoText = rowTwoText.substring(0, rowTwoText.length - 2);
    return rowTwoText;
};

/**
* Get the width of an SOP progress bar.
* @param {Number} startWidthFactor The start width factor to start out from for
*                                 the
*                                 screenWidthToProgressBarWidthFactorIncreaseRatio
*                                 when the bar width is 0 pixels.
* @param {Number} screenWidthToProgressBarWidthFactorIncreaseRatio
*                                 The ratio at which to calculate the
*                                 progress bar width based on the screen
*                                 width.
*
*/
export function getProgressBarWidth(startWidthFactor,
        screenWidthToProgressBarWidthMultiplicandIncreaseRatio) {
    let screenWidth = SCREEN_WIDTH;
    // ====================================================
    // Algorithm used to determine progress bar 1. start width factor and
    // 2. screen width to progress bar width factor increase ratio:
    //   180 = best width for progress bar when screen width is 360
    //   890 = best width for progress bar when screen width is 1080
    //   180 / 360 = .5
    //   890 / 1080 = .82
    //   1080 - 360 = 720
    //   (.82 - .5) / 720 = .0004444~ (screen width to progress bar ratio)
    //   360 * .00044444 = .15999840
    //   .5 - .15999840 = .34000160 (width for progress bar when screen width is 0)
    // ====================================================
    let sceenWidthToProgressBarRatio =
            ( screenWidth * screenWidthToProgressBarWidthMultiplicandIncreaseRatio );
    let progressBarWidth = (
            ( startWidthFactor + sceenWidthToProgressBarRatio ) * screenWidth ).toFixed(0);
    return parseInt(progressBarWidth);
};

/**
* Get the height of an SOP progress bar.
* @param {Number} getSmallVersionHeight Whether or not to get the height of the
*                                       small version progress bar.
*/
export function getProgressBarHeight(getSmallVersionHeight = false) {
    let progressBarHeight;
    if (getSmallVersionHeight) {
        progressBarHeight = 12;
    } else {
        progressBarHeight = 14;
    }
    return moderateScale(progressBarHeight, AppDimens.SCALE_FACTOR);
};

// ====================================================================================
// ====================================================================================

// /**
// * Get the job shift load.
// * @param {Object} jobShift              The job shift to check in
// * @param {Number} jobShiftLoadIdOrUseId The job shift load ID or use ID to get
// *                                       the job shift of
// * @param {Boolean} getUsingLoadId       Get using the load ID (default = false)
// */
// export function getJobShiftLoad(jobShift, jobShiftLoadIdOrUseId,
//         getUsingLoadId = false) {
//     for (const _jobShiftLoad of jobShift.loads) {
//         if (
//             ( getUsingLoadId && _jobShiftLoad.load_id === jobShiftLoadIdOrUseId ) ||
//             ( !getUsingLoadId && _jobShiftLoad.load_use_id === jobShiftLoadIdOrUseId )
//         ) {
//             return _jobShiftLoad;
//         }
//     }
// }

/**
* Make the get jobs for the user request.
*/
async function componentMakeGetJobsForUserRequestAsync(callback) {
    let newJobs;
    let userObje = ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
    if (userObje.accountType === 'recruiter') {
        await EjfApi.makeGetJobsWithinLastNDaysRequestAsync(60, (success, responseBodyJson, userMessage) => {
            if (success) {
                newJobs = responseBodyJson.jobs;
            }
            if (typeof callback !== 'undefined') {
                callback(success, responseBodyJson.jobs);
            }
        });
    } else {
        await EjfApi.makeGetJobsByCompanyIdRequestAsync(userObje.company.id, (success, responseBodyJson, userMessage) => {
            if (success) {
                newJobs = responseBodyJson.jobs;
            }
            if (typeof callback !== 'undefined') {
                callback(success, responseBodyJson.jobs);
            }
        });
    }
    return newJobs;
}

/**
* Make the get jobs request and navigate back to the parent screen.
* @param {Object}  props          The component's props
* @param {Object}  setConfigShowTransparentCircleLoadingBar
*                    The component's setConfigShowTransparentCircleLoadingBar
*                    function
* @param {Object}  job            The job
* @param {Object}  reduxStoreLoadScreenViewAppState
*                    The Redux store load screen view app state
* @param {String}  onGetJobsByCompanyIdRequestSucceededMessage
*                    The message to display after the get job shift load
*                    request succeeded.
* @param {String}  onGetJobsByCompanyIdRequestFailedMessage
*                    The message to display after the get job shift load
*                    request failed.
*/
export async function compMakeGetJobsReqsAndNavgBackToParentScreenAsync(
        props, setConfigShowTransparentCircleLoadingBar, job,
        reduxStoreLoadScreenViewAppState,
        onGetJobsByCompanyIdRequestSucceededMessage, onGetJobsByCompanyIdRequestFailedMessage) {
    (async () => {
        let newJobsArray = await componentMakeGetJobsForUserRequestAsync();

        setConfigShowTransparentCircleLoadingBar(false);

        let reduxStoreAppStateHomeScreenState = ReduxStore.getState().appState.screens.home;
        reduxStoreAppStateHomeScreenState.setUpJobs({ 'key': 'open' }, newJobsArray, true);

        if (newJobsArray === null) {
            Alert.alert(null, onGetJobsByCompanyIdRequestFailedMessage,
                [ { text: 'OK', onPress: () => {
                    props.navigation.navigate('Home');
                } } ],
                { cancelable: false }
            );
        } else {
            Alert.alert(null, onGetJobsByCompanyIdRequestSucceededMessage,
                [ { text: 'OK', onPress: () => {
                    props.navigation.navigate('Home', {
                        'jobs': newJobsArray,
                    });
                } } ],
                { cancelable: false }
            );
        }
    })();
};

/**
* Make the get candidates request.
*/
async function componentMakeGetCandidatesRequestAsync(callback) {
    let newCandidates = null;
    await EjfApi.makeGetCandidatesRequestAsync((success, responseBodyJson, userMessage) => {
        if (success) {
            newCandidates = responseBodyJson.jobs;
        }
        if (typeof callback !== 'undefined') {
            callback(success, responseBodyJson.jobs);
        }
    });
    return newCandidates;
}

/**
* Make the get candidates request and navigate back to the parent screen.
* @param {Object}  props          The component's props
* @param {Object}  setConfigShowTransparentCircleLoadingBar
*                    The component's setConfigShowTransparentCircleLoadingBar
*                    function
* @param {Object}  job            The job
* @param {Object}  reduxStoreLoadScreenViewAppState
*                    The Redux store load screen view app state
* @param {String}  onGetCandidatesRequestSucceededMessage
*                    The message to display after the get job shift load
*                    request succeeded.
* @param {String}  onGetCandidatesRequestFailedMessage
*                    The message to display after the get job shift load
*                    request failed.
*/
export async function compMakeGetCandidatesReqsAndNavgBackToParentScreenAsync(
        props, setConfigShowTransparentCircleLoadingBar, job,
        reduxStoreLoadScreenViewAppState,
        onGetCandidatesRequestSucceededMessage, onGetCandidatesRequestFailedMessage) {
    (async () => {
        let newJobsArray = await componentMakeGetJobsForUserRequestAsync();
        
        // ----------------------------------------
        // TODO: Get candidates and store them directly in the job.
        // let newCandidatesArray = await componentMakeGetCandidatesRequestAsync();
        // ----------------------------------------

        setConfigShowTransparentCircleLoadingBar(false);
        
        //let reduxStoreAppStateHomeScreenState = ReduxStore.getState().appState.screens.home;
        //reduxStoreAppStateHomeScreenState.setUpCandidates({ 'key': 'open' }, newCandidatesArray, true);

        if (newJobsArray === null) {
            Alert.alert(null, onGetCandidatesRequestFailedMessage,
                [ { text: 'OK', onPress: () => {
                    props.navigation.navigate('Home');
                    //props.navigation.goBack(null);
                } } ],
                { cancelable: false }
            );
        } else {
            Alert.alert(null, onGetCandidatesRequestSucceededMessage,
                [ { text: 'OK', onPress: () => {
                    props.navigation.navigate('Home', {
                       'jobs': newJobsArray,
                    });
                    //props.navigation.goBack(null);
                } } ],
                { cancelable: false }
            );
        }
    })();
};

export default {
    getHeaderSettingsListDialogLogOutListItems,
    getUserJobShiftAccessRole,
    getJobShiftItemSecondRowListText,
    getProgressBarWidth,
    getProgressBarHeight,
    IS_LARGE_2_SCREEN,
    IS_LARGE_SCREEN,
    IS_REGULAR_SCREEN,
    IS_SMALL_SCREEN,
    IS_SMALL_2_SCREEN,
    componentMakeGetJobsForUserRequestAsync,
    compMakeGetJobsReqsAndNavgBackToParentScreenAsync,
    componentMakeGetCandidatesRequestAsync,
    compMakeGetCandidatesReqsAndNavgBackToParentScreenAsync,
}
