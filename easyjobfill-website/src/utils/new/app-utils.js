/*
 * File:
 *   app-utils.js
 *
 * Description:
 *   Application utilities
 */

import { decode as atob } from 'base-64';
import { DevelopmentConstants } from 'src/constants';
import AsyncStorageKeys from 'src/database/new/async-storage-keys';
import ReduxStore from 'src/database/new/redux-store';
import ReducerActions from 'src/database/new/actions/reducer-actions';
import { RestApiConstants } from 'src/rest-api/new';

/**
 * Check if the user is logged in.
 */
export function isUserLoggedIn() {
  let logInReqsData =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER];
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
export function logOutUser(clearUserLogInData = true) {
  if (clearUserLogInData) {
    ReduxStore.dispatch(
      ReducerActions.EjfRequestData.setData(RestApiConstants.RequestUris.LOG_IN_USER, undefined)
    );
  }
  ReduxStore.dispatch(
    ReducerActions.EjfRequestData.setData(
      RestApiConstants.RequestUris.ADD_AND_LOG_IN_USER,
      undefined
    )
  );
  ReduxStore.dispatch(
    ReducerActions.EjfRequestData.setData(
      RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID,
      undefined
    )
  );
  ReduxStore.dispatch(
    ReducerActions.EjfRequestData.setData(RestApiConstants.RequestUris.GET_CANDIDATES, undefined)
  );
  ReduxStore.dispatch(
    ReducerActions.EjfRequestData.setData(
      RestApiConstants.RequestUris.GET_MESSAGE_THREADS,
      undefined
    )
  );
  ReduxStore.dispatch(
    ReducerActions.EjfRequestData.setData(RestApiConstants.RequestUris.GET_MESSAGES, undefined)
  );
  ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentlyUsedJobId(undefined));
  ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentlyUsedCandidateId(undefined));
  ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentlyUsedMessageThreads(undefined));

  // We need to set a timeout for clearing the user data because the current
  // view will still be rendered in the foreground, resulting in weird UI
  // changes or errors.
  if (clearUserLogInData) {
    setTimeout(() => {
      ReduxStore.dispatch(
        ReducerActions.EjfRequestData.clearData(RestApiConstants.RequestUris.LOG_IN_USER)
      );
    }, 1000);
  }
}

export function convertAppMessageThreadResponseJsonToFrameworkJson(messageThreadJsonObject) {
  let userJsonObje =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user;
  // Node: participants and participantIds only include the users messages are being sent to.
  let participants = [];
  let participantIds = [];
  if (messageThreadJsonObject.initiallySentFromUser.id === userJsonObje.id) {
    participants.push({
      id: messageThreadJsonObject.initiallySentToUser.id,
      accountType: messageThreadJsonObject.initiallySentToUser.accountType,
      name:
        messageThreadJsonObject.initiallySentToUser.firstName +
        ' ' +
        messageThreadJsonObject.initiallySentToUser.lastName,
    });
    participantIds.push(messageThreadJsonObject.initiallySentToUser.id);
  } else {
    participants.push({
      id: messageThreadJsonObject.initiallySentFromUser.id,
      accountType: messageThreadJsonObject.initiallySentFromUser.accountType,
      name:
        messageThreadJsonObject.initiallySentFromUser.firstName +
        ' ' +
        messageThreadJsonObject.initiallySentFromUser.lastName,
    });
    participantIds.push(messageThreadJsonObject.initiallySentFromUser.id);
  }
  return {
    id: messageThreadJsonObject.id,
    participantIds: participantIds,
    type: 'ONE_TO_ONE',
    unreadCount: 0,
    participants: participants,
  };
}

export function isJobInUserFavoriteJobList(job) {
  let userFavoriteJobIdsArray =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.favorites
      .jobIds;
  for (const userFavoriteJobId of userFavoriteJobIdsArray) {
    if (userFavoriteJobId === job.id) {
      return true;
    }
  }
  return false;
}
