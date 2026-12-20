/*
* File:
*   app-utils.js
* 
* Description:
*   Application utilities
*/

import { Platform } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { decode as atob } from 'base-64';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DevelopmentConstants } from '../constants';
import AsyncStorageKeys from '../database/async-storage-keys';
import ReduxStore from '../database/redux-store';
import ReducerActions from '../database/actions/reducer-actions';
import { RestApiConstants } from '../rest-api';

/**
* Check if the user is logged in.
*/
export function isUserLoggedIn() {
    let logInReqsData = ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER];
    return typeof logInReqsData !== 'undefined' && Object.keys(logInReqsData).length !== 0;
}

/**
* Check if the user token has expired.
*/
export function isUserTokenExpired() {
    // let logInReqsData = ReduxStore.getState().ejfRequestData[
    //     RestApiConstants.RequestUris.LOG_IN_USER];
    // let authTokenPart2 = logInReqsData.token.split('.')[1];
    // let decoded = atob(authTokenPart2);
    // let exprEpoch = decoded.match(/"exp":([0-9]+)/)[1];
    // if (isNaN(exprEpoch)) {
    //   return true;
    // } else {
    //   exprEpoch *= 1000; // Currently is in seconds.
    //   let exprDate = new Date(parseInt(exprEpoch));
    //   let exprDateCurrDateDelta = exprDate.getTime() - Date.now();
    //   if (exprDateCurrDateDelta <= 0) {
    //     return true;
    //   }
    // }
    return false;
}

/**
* Check if the user token has expired.
*/
// export function doesUserNeedToBeLoggedOut() {
//   console.log('ReduxStore.getState().appState.general.user.doesUserNeedToBeLoggedOut: ' + JSON.stringify(ReduxStore.getState().appState.general.user.
//   return
//       ReduxStore.getState().appState.general.user.doesUserNeedToBeLoggedOut &&
            
// }

/**
* Log out the user.
* @param {Object}  props                          The component's props
* @param {Boolean} wasLoggedOutDueToExpiredToken  Whether or not the user was
*                                                 logged out due to an expired
*                                                 token.
*/
export function logOutUser(props, wasLoggedOutDueToExpiredToken = false) {
    ReduxStore.dispatch(ReducerActions.EjfRequestData.setData(RestApiConstants.RequestUris.LOG_IN_USER, undefined));
    ReduxStore.dispatch(ReducerActions.EjfRequestData.setData(RestApiConstants.RequestUris.ADD_AND_LOG_IN_USER, undefined));
    ReduxStore.dispatch(ReducerActions.EjfRequestData.setData(RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID, undefined));
    ReduxStore.dispatch(ReducerActions.EjfRequestData.setData(RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS, undefined));
    ReduxStore.dispatch(ReducerActions.EjfRequestData.setData(RestApiConstants.RequestUris.GET_CANDIDATES, undefined));
    ReduxStore.dispatch(ReducerActions.EjfRequestData.setData(RestApiConstants.RequestUris.GET_MESSAGE_THREADS, undefined));
    ReduxStore.dispatch(ReducerActions.EjfRequestData.setData(RestApiConstants.RequestUris.GET_MESSAGES, undefined));
    props.navigation.navigate('LogIn', {
        wasLoggedOutDueToExpiredToken: wasLoggedOutDueToExpiredToken,
    });
    
    // We need to set a timeout for clearing the user data because the current
    // view will still be rendered in the foreground, resulting in weird UI
    // changes or errors.
    setTimeout(() => {
        ReduxStore.dispatch(ReducerActions.EjfRequestData.clearData(RestApiConstants.RequestUris.LOG_IN_USER));
    }, 1000);
}

/**
* Check if has internet.
*/
export async function checkIfHasInternet() {
    if (DevelopmentConstants.ENABLE_DEVELOPMENT_MODE && DevelopmentConstants.ENABLE_TEST_NO_INTERNET_CONNECTION) {
        return false;
    }
    if (Platform.OS === 'android') {
        let netw = await NetInfo.fetch();
        return netw.isConnected;
    } else {
        function handleFirstConnectivityChange(state) {
            NetInfo.removeEventListener('connectionChange', this.handleFirstConnectivityChange);
            return state.isConnected;
        };
        NetInfo.addEventListener('connectionChange', this.handleFirstConnectivityChange);
    }
}

export function isJobInUserFavoriteJobList(job) {
    let userFavoriteJobIdsArray = ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.favorites.jobIds;
    for (const userFavoriteJobId of userFavoriteJobIdsArray) {
        if (userFavoriteJobId === job.id) {
            return true;
        }
    }
    return false;
}
