/*
 * File:
 *   easyjobfill-api.js
 */

import { AppConstants, DevelopmentConstants } from 'src/constants';
import ReduxStore from '../../database/new/redux-store';
import ReducerActions from '../../database/new/actions/reducer-actions';
import { DateUtils, LangUtils, LocationUtils, Logger } from 'src/utils/new';
import { RestApiConstants } from './';

const LOG_TAG = 'easyjobfill-api.js';

export const RequestType = Object.freeze({
  /*
        Verification
    */
  REQUEST_NEW_EMAIL_ADDRESS_VERIFICATION_CODE: {
    value: 1,
    label: 'REQUEST_NEW_EMAIL_ADDRESS_VERIFICATION_CODE',
    uri: RestApiConstants.RequestUris.REQUEST_NEW_EMAIL_ADDRESS_VERIFICATION_CODE,
  },
  VERIFY_NEW_EMAIL_ADDRESS_VERIFICATION_CODE: {
    value: 2,
    label: 'VERIFY_NEW_EMAIL_ADDRESS_VERIFICATION_CODE',
    uri: RestApiConstants.RequestUris.VERIFY_NEW_EMAIL_ADDRESS_VERIFICATION_CODE,
  },
  /*
        Users
    */
  LOG_IN_USER: { value: 10, label: 'LOG_IN_USER', uri: RestApiConstants.RequestUris.LOG_IN_USER },
  GET_USER_DATA: {
    value: 11,
    label: 'GET_USER_DATA',
    uri: RestApiConstants.RequestUris.GET_USER_DATA,
  },
  ADD_AND_LOG_IN_USER: {
    value: 121,
    label: 'ADD_AND_LOG_IN_USER',
    uri: RestApiConstants.RequestUris.ADD_AND_LOG_IN_USER,
  },
  UPDATE_USER: { value: 13, label: 'UPDATE_USER', uri: RestApiConstants.RequestUris.UPDATE_USER },
  UPDATE_USER_USING_VERIFICATION_CODE: {
    value: 14,
    label: 'UPDATE_USER_USING_VERIFICATION_CODE',
    uri: RestApiConstants.RequestUris.UPDATE_USER_USING_VERIFICATION_CODE,
  },
  DELETE_USER: { value: 15, label: 'DELETE_USER', uri: RestApiConstants.RequestUris.DELETE_USER },
  SEARCH_USERS_BY_NAME: {
    value: 16,
    label: 'SEARCH_USERS_BY_NAME',
    uri: RestApiConstants.RequestUris.SEARCH_USERS_BY_NAME,
  },
  GET_ALL_APPLICATION_USERS: {
    value: 17,
    label: 'GET_ALL_APPLICATION_USERS',
    uri: RestApiConstants.RequestUris.GET_ALL_APPLICATION_USERS,
  },
  /*
        Jobs
    */
  GET_JOBS_BY_COMPANY_ID: {
    value: 30,
    label: 'GET_JOBS_BY_COMPANY_ID',
    uri: RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID,
  },
  GET_JOBS_WITHIN_LAST_N_DAYS: {
    value: 31,
    label: 'GET_JOBS_WITHIN_LAST_N_DAYS',
    uri: RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS,
  },
  ADD_JOB: { value: 32, label: 'ADD_JOB', uri: RestApiConstants.RequestUris.ADD_JOB },
  CLOSE_JOB: { value: 33, label: 'CLOSE_JOB', uri: RestApiConstants.RequestUris.CLOSE_JOB },
  REOPEN_JOB: { value: 34, label: 'REOPEN_JOB', uri: RestApiConstants.RequestUris.REOPEN_JOB },
  UPDATE_JOB: { value: 35, label: 'UPDATE_JOB', uri: RestApiConstants.RequestUris.UPDATE_JOB },
  /*
        Candidates
    */
  GET_CANDIDATES: {
    value: 40,
    label: 'GET_CANDIDATES',
    uri: RestApiConstants.RequestUris.GET_CANDIDATE,
  },
  ADD_CANDIDATE: {
    value: 41,
    label: 'ADD_CANDIDATE',
    uri: RestApiConstants.RequestUris.ADD_CANDIDATE,
  },
  UPDATE_CANDIDATE: {
    value: 42,
    label: 'UPDATE_CANDIDATE',
    uri: RestApiConstants.RequestUris.UPDATE_CANDIDATE,
  },
  /*
        User favorites
    */
  ADD_USER_FAVORITE_JOB: {
    value: 50,
    label: 'ADD_USER_FAVORITE_JOB',
    uri: RestApiConstants.RequestUris.ADD_USER_FAVORITE_JOB,
  },
  REMOVE_USER_FAVORITE_JOB: {
    value: 50,
    label: 'REMOVE_USER_FAVORITE_JOB',
    uri: RestApiConstants.RequestUris.REMOVE_USER_FAVORITE_JOB,
  },
  /*
        Files
    */
  GET_FILE: { value: 60, label: 'GET_FILE', uri: RestApiConstants.RequestUris.GET_FILE },
  UPLOAD_FILE: { value: 61, label: 'UPLOAD_FILE', uri: RestApiConstants.RequestUris.UPLOAD_FILE },
  /*
        Message
    */
  GET_MESSAGE_THREADS: {
    value: 70,
    label: 'GET_MESSAGE_THREADS',
    uri: RestApiConstants.RequestUris.GET_MESSAGE_THREADS,
  },
  GET_MESSAGES: {
    value: 71,
    label: 'GET_MESSAGES',
    uri: RestApiConstants.RequestUris.GET_MESSAGES,
  },
  CREATE_MESSAGE: {
    value: 71,
    label: 'CREATE_MESSAGE',
    uri: RestApiConstants.RequestUris.CREATE_MESSAGE,
  },
  /*
        User recruiter subscriptions
    */
  GET_USER_RECRUITER_SUBSCRIPTION: {
    value: 80,
    label: 'GET_USER_RECRUITER_SUBSCRIPTION',
    uri: RestApiConstants.RequestUris.GET_USER_RECRUITER_SUBSCRIPTION,
  },
  CREATE_USER_RECRUITER_SUBSCRIPTION: {
    value: 81,
    label: 'CREATE_USER_RECRUITER_SUBSCRIPTION',
    uri: RestApiConstants.RequestUris.CREATE_USER_RECRUITER_SUBSCRIPTION,
  },
  MANAGE_USER_RECRUITER_SUBSCRIPTION: {
    value: 82,
    label: 'MANAGE_USER_RECRUITER_SUBSCRIPTION',
    uri: RestApiConstants.RequestUris.MANAGE_USER_RECRUITER_SUBSCRIPTION,
  },
  /*
        Agreements
    */
  GET_PRIVACY_POLICY_AGREEMENT: {
    value: 100,
    label: 'GET_PRIVACY_POLICY_AGREEMENT',
    uri: RestApiConstants.RequestUris.GET_PRIVACY_POLICY_AGREEMENT,
  },
  /*
        Contact Us
    */
  SEND_SUPPORT_MESSAGE: {
    value: 110,
    label: 'SEND_SUPPORT_MESSAGE',
    uri: RestApiConstants.RequestUris.SEND_SUPPORT_MESSAGE,
  },
  /*
        Request proxy
    */
  MAKE_PROXY_REQUEST: {
    value: 120,
    label: 'MAKE_PROXY_REQUEST',
    uri: RestApiConstants.RequestUris.MAKE_PROXY_REQUEST,
  },
  MAKE_MULTIPLE_PROXIED_REQUESTS: {
    value: 121,
    label: 'MAKE_MULTIPLE_PROXIED_REQUESTS',
    uri: RestApiConstants.RequestUris.MAKE_MULTIPLE_PROXIED_REQUESTS,
  },
});

/*
    =============================================
        Verification
    =============================================
*/

export async function makeRequestEmailAddressVerificationCodeRequestAsync(
  userName,
  userAccountType,
  callback
) {
  let uriPath = RestApiConstants.RequestUris.createRequestEmailAddressVerificationCodeRequestUri(
    userName,
    userAccountType
  );
  await makeRequestAsync(
    RequestType.REQUEST_NEW_EMAIL_ADDRESS_VERIFICATION_CODE,
    undefined,
    'GET',
    uriPath,
    null,
    callback
  );
}

export async function makeVerifyEmailAddressVerificationCodeRequestAsync(
  userEmailAddress,
  verificationCode,
  callback
) {
  let uriPath = RestApiConstants.RequestUris.createVerifyEmailAddressVerificationCodeRequestUri(
    userEmailAddress,
    verificationCode
  );
  await makeRequestAsync(
    RequestType.VERIFY_NEW_EMAIL_ADDRESS_VERIFICATION_CODE,
    undefined,
    'POST',
    uriPath,
    null,
    callback
  );
}

/*
    =============================================
        Users
    =============================================
*/

export async function makeLogInRequestAsync(
  userEmailAddress,
  userPassword,
  userAccountType,
  callback
) {
  let uriPath = RestApiConstants.RequestUris.createLogInRequestUri(userAccountType);
  let reqsBody = {
    userPhoneNumberEmailAddressOrName: userEmailAddress,
    userPassword: userPassword,
  };
  await makeRequestAsync(RequestType.LOG_IN_USER, undefined, 'POST', uriPath, reqsBody, callback);
}

export async function makeGetUserDataRequestAsync(callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createGetUserDataRequestUri(userId, userAccountType);
  await makeRequestAsync(RequestType.GET_USER_DATA, undefined, 'GET', uriPath, null, callback);
}

export async function makeAdminLogInRequestAsync(userEmailAddress, userAccountType, callback) {
  let adminAuthenticationKey =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user
      .adminAuthenticationKey;
  let uriPath = RestApiConstants.RequestUris.createLogInRequestUri(userAccountType);
  let reqsBody = {
    userPhoneNumberEmailAddressOrName: userEmailAddress,
    adminAuthenticationKey: adminAuthenticationKey,
  };
  await makeRequestAsync(RequestType.LOG_IN_USER, undefined, 'POST', uriPath, reqsBody, callback);
}

export async function makeAddAndLogInUserRequestAsync(userAccountType, requestBody, callback) {
  let uriPath = RestApiConstants.RequestUris.createAddAndLogInUserRequestUri(userAccountType);
  await makeRequestAsync(
    RequestType.ADD_AND_LOG_IN_USER,
    undefined,
    'POST',
    uriPath,
    requestBody,
    callback
  );
}

export async function makeUpdateUserRequestAsync(user, callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let reqsBody = {
    ...user,
  };
  let uriPath = RestApiConstants.RequestUris.createUpdateUserRequestUri(
    userId,
    userAccountType,
    userAccountType
  );
  await makeRequestAsync(RequestType.UPDATE_USER, undefined, 'PUT', uriPath, reqsBody, callback);
}

export async function makeUpdateUserUsingVerificationCodeRequestAsync(
  user,
  userAccountType,
  verificationCode,
  verificationUserEmailAddress,
  callback
) {
  let reqsBody = {
    ...user,
  };
  let uriPath = RestApiConstants.RequestUris.createUpdateUserUsingVerificationCodeRequestUri(
    userAccountType,
    verificationCode,
    verificationUserEmailAddress
  );
  await makeRequestAsync(
    RequestType.UPDATE_USER_USING_VERIFICATION_CODE,
    undefined,
    'PUT',
    uriPath,
    reqsBody,
    callback
  );
}

export async function makeDeleteUserAccountRequestAsync(userName, userPassword, callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createDeleteUserAccountRequestUri(
    userId,
    userAccountType,
    userName,
    userPassword
  );
  await makeRequestAsync(RequestType.DELETE_USER, undefined, 'DELETE', uriPath, null, callback);
}

export async function makeSearchUsersByNameRequestAsync(searchQuery, callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createSearchUsersByNameRequestUri(
    searchQuery,
    userId,
    userAccountType
  );
  await makeRequestAsync(
    RequestType.SEARCH_USERS_BY_NAME,
    undefined,
    'GET',
    uriPath,
    null,
    callback
  );
}

/*
    =============================================
        Jobs
    =============================================
*/

export async function makeGetJobsByCompanyIdRequestAsync(companyId, callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createGetJobsByCompanyIdRequestUri(
    companyId,
    userId,
    userAccountType
  );
  await makeRequestAsync(
    RequestType.GET_JOBS_BY_COMPANY_ID,
    undefined,
    'GET',
    uriPath,
    null,
    callback
  );
}

export async function makeGetJobsWithinLastNDaysRequestAsync(lastNDays, callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createGetJobsWithinLastNDaysRequestUri(
    lastNDays,
    userId,
    userAccountType
  );
  await makeRequestAsync(
    RequestType.GET_JOBS_WITHIN_LAST_N_DAYS,
    undefined,
    'GET',
    uriPath,
    null,
    callback
  );
}

export async function makeAddJobRequestAsync(job, callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createAddJobRequestUri(userId, userAccountType);
  let reqsData = {
    ...job,
  };
  await makeRequestAsync(RequestType.ADD_JOB, undefined, 'POST', uriPath, reqsData, callback);
}

export async function makeUpdateJobRequestAsync(job, callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createUpdateJobRequestUri(
    job.id,
    userId,
    userAccountType
  );
  let reqsData = {
    ...job,
  };
  await makeRequestAsync(RequestType.UPDATE_JOB, undefined, 'PUT', uriPath, reqsData, callback);
}

export async function makeCloseJobRequestAsync(jobId, callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createCloseJobRequestUri(
    jobId,
    userId,
    userAccountType
  );
  await makeRequestAsync(RequestType.CLOSE_JOB, undefined, 'POST', uriPath, null, callback);
}

export async function makeReopenJobRequestAsync(jobId, callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createReopenJobRequestUri(
    jobId,
    userId,
    userAccountType
  );
  await makeRequestAsync(RequestType.REOPEN_JOB, undefined, 'POST', uriPath, null, callback);
}

/*
    =============================================
        Candidates
    =============================================
*/

export async function makeGetCandidatesRequestAsync(callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createGetCandidatesRequestUri(userId, userAccountType);
  await makeRequestAsync(RequestType.GET_CANDIDATES, undefined, 'GET', uriPath, null, callback);
}

/**
 * Make the add candidate request.
 * @param {Object} requestBody   Must be a JSON object with the format:
 *                               { "uploadFile": { "name": "", "mimeType": "", "uri": "", "size": "" }, "data": { <other_data> } }
 */
export async function makeAddCandidateRequestAsync(requestBody, callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createAddCandidateRequestUri(userId, userAccountType);
  let reqsBody = {
    ...requestBody,
  };
  await makeRequestAsync(RequestType.ADD_CANDIDATE, undefined, 'POST', uriPath, reqsBody, callback);
}

/**
 * Make the update candidate request.
 * @param {Object} requestBody   Must be a JSON object with the format:
 *                               { "uploadFile": { "name": "", "mimeType": "", "uri": "", "size": "" }, "data": { <other_data> } }
 */
export async function makeUpdateCandidateRequestAsync(candidateId, updatedCandidate, callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createUpdateCandidateRequestUri(
    candidateId,
    userId,
    userAccountType
  );
  let reqsBody = {
    ...updatedCandidate,
  };
  await makeRequestAsync(
    RequestType.UPDATE_CANDIDATE,
    undefined,
    'PUT',
    uriPath,
    reqsBody,
    callback
  );
}

/*
    =============================================
        User favorites
    =============================================
*/

export async function makeAddUserFavoriteJobRequest(jobId, userId, userAccountType, callback) {
  let uriPath = RestApiConstants.RequestUris.createAddUserFavoriteJobRequestUri(
    jobId,
    userId,
    userAccountType
  );
  await makeRequestAsync(
    RequestType.ADD_USER_FAVORITE_JOB,
    undefined,
    'POST',
    uriPath,
    null,
    callback
  );
}

export async function makeRemoveUserFavoriteJobRequest(jobId, userId, userAccountType, callback) {
  let uriPath = RestApiConstants.RequestUris.createRemoveUserFavoriteJobRequestUri(
    jobId,
    userId,
    userAccountType
  );
  await makeRequestAsync(
    RequestType.REMOVE_USER_FAVORITE_JOB,
    undefined,
    'DELETE',
    uriPath,
    null,
    callback
  );
}

/*
    =============================================
        User recruiter subscriptions
    =============================================
*/

export async function makeGetUserRecruiterSubscriptionRequest(callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let uriPath = RestApiConstants.RequestUris.createGetUserRecruiterSubscriptionRequestUri(userId);
  await makeRequestAsync(
    RequestType.GET_USER_RECRUITER_SUBSCRIPTION,
    undefined,
    'GET',
    uriPath,
    null,
    callback
  );
}

export async function makeCreateUserRecruiterSubscriptionRequest(requestBody, callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let uriPath =
    RestApiConstants.RequestUris.createCreateUserRecruiterSubscriptionRequestUri(userId);
  let reqsBody = {
    ...requestBody,
  };
  await makeRequestAsync(
    RequestType.CREATE_USER_RECRUITER_SUBSCRIPTION,
    undefined,
    'POST',
    uriPath,
    reqsBody,
    callback
  );
}

export async function makeManageUserRecruiterSubscriptionRequest(requestBody, callback) {
  let reqsBody = {
    ...requestBody,
  };
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let uriPath =
    RestApiConstants.RequestUris.createManageUserRecruiterSubscriptionRequestUri(userId);
  await makeRequestAsync(
    RequestType.MANAGE_USER_RECRUITER_SUBSCRIPTION,
    undefined,
    'POST',
    uriPath,
    reqsBody,
    callback
  );
}

/*
    =============================================
        Files
    =============================================
*/

export async function makeGetFileRequestAsync(fileAccessCode, callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let uriPath = RestApiConstants.RequestUris.createGetFileRequestUri(userId, fileAccessCode);
  await makeRequestAsync(RequestType.GET_FILE, undefined, 'GET', uriPath, null, callback);
}

/**
 * Make the upload file request.
 * @param {Object} fileData   Must be a JSON object with the format:
 *                            { "uploadFile": { "name": "", "mimeType": "", "uri": "", "size": "" } }
 */
export async function makeUploadFileRequestAsync(fileData, callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let uriPath = RestApiConstants.RequestUris.createUploadFileRequestUri(userId);
  await makeRequestAsync(RequestType.UPLOAD_FILE, undefined, 'POST', uriPath, fileData, callback);
}

/*
    =============================================
        Messages
    =============================================
*/

export async function makeGetMessageThreadsRequestAsync(callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createGetMessageThreadsRequestUri(
    userId,
    userAccountType
  );
  await makeRequestAsync(
    RequestType.GET_MESSAGE_THREADS,
    undefined,
    'GET',
    uriPath,
    null,
    callback
  );
}

export async function makeGetMessageThreadMessagesRequestAsync(messageThreadId, callback) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createGetMessageThreadMessagesRequestUri(
    messageThreadId,
    userId,
    userAccountType
  );
  await makeRequestAsync(RequestType.GET_MESSAGES, undefined, 'GET', uriPath, null, callback);
}

export async function makeCreateMessageRequestAsync(messageObject, callback) {
  let senderUserId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let senderUserAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createCreateMessageRequestUri(
    senderUserId,
    senderUserAccountType
  );
  let reqsBody = {
    ...messageObject,
  };
  await makeRequestAsync(
    RequestType.CREATE_MESSAGE,
    undefined,
    'POST',
    uriPath,
    reqsBody,
    callback
  );
}

/*
    =============================================
        Agreements
    =============================================
*/

export async function makeGetPrivacyPolicyAgreementRequestAsync(callback) {
  let uriPath = RestApiConstants.RequestUris.createGetPrivacyPolicyAgreementRequestUri();
  await makeRequestAsync(
    RequestType.GET_PRIVACY_POLICY_AGREEMENT,
    undefined,
    'GET',
    uriPath,
    null,
    callback
  );
}

/*
    =============================================
        Contact Us
    =============================================
*/

export async function makeContactUsSendSupportMessageRequestAsync(requestBody, callback) {
  let uriPath = RestApiConstants.RequestUris.createContactUsSendSupportMessageRequestUri();
  let reqsBody = {
    ...requestBody,
  };
  await makeRequestAsync(
    RequestType.SEND_SUPPORT_MESSAGE,
    undefined,
    'POST',
    uriPath,
    reqsBody,
    callback
  );
}

/*
    =============================================
        Request proxy
    =============================================
*/

export async function makeProxyRequestRequestAsync(
  requestHttpMethod,
  requestUrl,
  requestHeaders,
  requestBody,
  callback
) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createMakeProxyRequestRequestUri(
    userId,
    userAccountType,
    requestHttpMethod,
    requestUrl
  );
  let reqsBody = {
    headers: requestHeaders,
    body: requestBody,
  };
  await makeRequestAsync(
    RequestType.MAKE_PROXY_REQUEST,
    undefined,
    'POST',
    uriPath,
    reqsBody,
    callback
  );
}

/**
 * Make the make multiple proxied requests request.
 * @param {Object} proxiedRequestsRequestBody   Must be a JSON array with JSON objects in the following format:
 *                                              { 'httpMethod': '<httpMethod>', 'url': '<url>, 'headers': '<headers>, 'body': '<body>, }
 */
export async function makeMultipleProxiedRequestsRequestAsync(
  proxiedRequestsRequestBody,
  callback
) {
  let userId =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.id;
  let userAccountType =
    ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].user.accountType;
  let uriPath = RestApiConstants.RequestUris.createMakeMultipleProxiedRequestsRequestUri(
    userId,
    userAccountType
  );
  let reqsBody = {
    proxiedRequests: proxiedRequestsRequestBody,
  };
  await makeRequestAsync(
    RequestType.MAKE_PROXY_REQUEST,
    undefined,
    'POST',
    uriPath,
    reqsBody,
    callback
  );
}

let sIsHandlingExpiredSession = false;

function handleExpiredSession() {
  if (sIsHandlingExpiredSession) return;
  sIsHandlingExpiredSession = true;
  // Imported lazily to avoid a circular import (app-utils imports this file).
  import('src/utils/new/app-utils')
    .then((AppUtils) => AppUtils.logOutUser())
    .catch(() => {})
    .finally(() => {
      window.location.assign('/auth/login?expired=1');
    });
}

/*
    =============================================
        Main request function
    =============================================
*/

async function makeRequestAsync(
  requestType,
  requestData,
  httpMethod,
  uriPath,
  requestBody,
  callback
) {
  ReduxStore.dispatch(
    ReducerActions.EjfRequestMetadata.setIsCurrentlyBeingMade(requestType.uri, true)
  );

  if (uriPath.includes('/searchFirm')) {
    uriPath = uriPath.replace('/searchFirm', '/search_firm');
  }
  let uri = (await RestApiConstants.BASE_URL) + uriPath;
  let response;
  try {
    let reqsHeaders;
    if (
      requestBody !== null &&
      (requestBody.hasOwnProperty('uploadFile') || requestBody.hasOwnProperty('data'))
    ) {
      reqsHeaders = {
        // For ReactJS, we cannot use a Content-Type header when sending a request of type
        // "multipart/form-data". Otherwise, we will get a 415 for some reason.
        //'Content-Type': 'multipart/form-data'
      };
    } else {
      reqsHeaders = {
        'Content-Type': 'application/json',
      };
    }
    if (requestType === RequestType.GET_PRIVACY_POLICY_AGREEMENT) {
      reqsHeaders = {
        ...reqsHeaders,
        Authorization: 'Bearer ' + RestApiConstants.AGREEMENTS_ENDPOINT_AUTHORIZATION_KEY,
      };
    } else if (
      requestType === RequestType.SEND_SUPPORT_MESSAGE ||
      requestType === RequestType.REQUEST_NEW_EMAIL_ADDRESS_VERIFICATION_CODE ||
      requestType === RequestType.VERIFY_NEW_EMAIL_ADDRESS_VERIFICATION_CODE ||
      requestType === RequestType.UPDATE_USER_USING_VERIFICATION_CODE
    ) {
      reqsHeaders = {
        ...reqsHeaders,
        Authorization: 'Bearer ' + AppConstants.Keys.APP_API_ENDPOINT_GENERAL_SECRET_AUTH_KEY,
      };
    } else if (
      requestType !== RequestType.LOG_IN_USER &&
      requestType !== RequestType.ADD_AND_LOG_IN_USER
    ) {
      reqsHeaders = {
        ...reqsHeaders,
        Authorization:
          'Bearer ' +
          ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER].token,
      };
    }
    // reqsHeaders = {
    //    ...reqsHeaders,
    //    'Access-Control-Allow-Origin': 'http://localhost:8080',
    // }

    let usedBody;
    if (requestBody !== null) {
      if (requestBody.hasOwnProperty('uploadFile') || requestBody.hasOwnProperty('data')) {
        const formData = new FormData();
        // #hasOwnProperty() will return true even if the value has been assigned as undefined.
        // So therefore, we must check also if the value is undefined.
        if (
          requestBody.hasOwnProperty('uploadFile') &&
          typeof requestBody.uploadFile !== 'undefined'
        ) {
          requestBody.uploadFile.forEach((file) => {
            formData.append('file', file);
          });
        }
        if (requestBody.uploadNamedFiles) {
          Object.entries(requestBody.uploadNamedFiles).forEach(([key, file]) => {
            if (file) formData.append(key, file);
          });
        }
        // Note: When using "multipart/form-data", you have to pass all
        //       other parameters as strings. Sending JSON objects causes
        //       the whole request to fail.
        formData.append('data', JSON.stringify(requestBody.data));
        usedBody = formData;
      } else {
        usedBody = JSON.stringify(requestBody);
      }
    }
    response = await LangUtils.timeout(
      RestApiConstants.HTTP_REQUEST_TIMEOUT_MS,
      fetch(uri, {
        method: httpMethod,
        headers: reqsHeaders,
        body: usedBody,
      })
    );
  } catch (error) {
    // An error occurred processing the response or response JSON.
    callback(false, undefined, 'Failed to make request. Please try again later.');
    Logger.logError(LOG_TAG, 'Failed to make request to ' + uri + ': ' + error.message);
    return;
  }

  let logText = httpMethod + ' ' + uri + ': ' + response.status;

  if (response === undefined || !response.ok) {
    callback(false, undefined, 'Failed to make request. Please try again later.');
    Logger.logWarn(LOG_TAG, logText);
    return;
  }

  let respBodyJson;
  let respBodyTextHtml;
  if (response.headers.get('content-type').includes('application/json')) {
    try {
      respBodyJson = await response.json();
    } catch (error) {
      callback(false, undefined, 'An error occurred.');
      Logger.logError(
        LOG_TAG,
        'Failed to get response body for request ' + uri + ': ' + error.message
      );
      return;
    }

    if (respBodyJson.error) {
      // The saved log-in is no longer accepted by the server (for example it expired, or the account
      // logged in again somewhere that replaced it). Log out cleanly instead of showing
      // "User token invalid" on whatever the user was doing.
      if (
        respBodyJson.error.type === 'UNAUTHORIZED' &&
        /user token invalid/i.test(respBodyJson.error.message || '') &&
        requestType !== RequestType.LOG_IN_USER &&
        requestType !== RequestType.ADD_AND_LOG_IN_USER &&
        typeof window !== 'undefined'
      ) {
        ReduxStore.dispatch(
          ReducerActions.EjfRequestMetadata.setIsCurrentlyBeingMade(requestType.uri, false)
        );
        callback(false, respBodyJson, 'Your session expired. Please log in again.');
        Logger.logWarn(LOG_TAG, 'Session expired for request ' + uri);
        handleExpiredSession();
        return;
      }
      let userMesg =
        typeof respBodyJson.error.message === 'undefined'
          ? 'Error received.'
          : respBodyJson.error.message;
      callback(false, respBodyJson, userMesg);
      Logger.logWarn(
        LOG_TAG,
        'An error response was received for request ' + uri + ': ' + JSON.stringify(respBodyJson)
      );
      return;
    }
  } else if (response.headers.get('content-type').includes('text/html')) {
    respBodyTextHtml = await response.text();
  }

  switch (requestType) {
    case RequestType.LOG_IN_USER:
      if (respBodyJson.user.accountType === 'admin') {
        // Note: You should not add arrays directly to the EjfRequestData reducer action because the reducer always
        //       converts the data to a JSON object, and if an array is passed, you will get a JSON object with
        //       the keys being incremented numbers.
        ReduxStore.dispatch(
          ReducerActions.EjfRequestData.setData(
            RestApiConstants.RequestUris.GET_ALL_APPLICATION_USERS,
            { allApplicationUsers: respBodyJson.allApplicationUsers }
          )
        );
      }

      let userJsonObje =
        ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN_USER]?.user;
      if (
        typeof userJsonObje !== 'undefined' &&
        typeof userJsonObje.adminAuthenticationKey !== 'undefined'
      ) {
        respBodyJson.user.adminAuthenticationKey = userJsonObje.adminAuthenticationKey;
      }

      if (DevelopmentConstants.ENABLE_DEVELOPMENT_MODE) {
        respBodyJson.user.subscription = {
          type: 'pro',
          createdAt: new Date().toISOString(),
          isAutoRenewalEnabled: true,
        };
      }
      break;
    case RequestType.GET_USER_DATA:
      ReduxStore.dispatch(
        ReducerActions.EjfRequestData.setData(
          RestApiConstants.RequestUris.LOG_IN_USER,
          respBodyJson
        )
      );
      break;
    case RequestType.ADD_AND_LOG_IN_USER:
      // We need to add the response body JSON object retrieved from the add and log in user request and put it
      // in the LOG_IN_USER request type because LOG_IN_USER is used throughout the app to retrieve the user.
      ReduxStore.dispatch(
        ReducerActions.EjfRequestData.setData(
          RestApiConstants.RequestUris.LOG_IN_USER,
          respBodyJson
        )
      );
      break;
    case RequestType.UPDATE_USER:
      break;
    case RequestType.UPDATE_USER_USING_VERIFICATION_CODE:
      break;
    case RequestType.DELETE_USER:
      break;
    case RequestType.SEARCH_USERS_BY_NAME:
      break;
    case RequestType.REQUEST_NEW_EMAIL_ADDRESS_VERIFICATION_CODE:
      break;
    case RequestType.VERIFY_NEW_EMAIL_ADDRESS_VERIFICATION_CODE:
      break;
    case RequestType.GET_JOBS_BY_COMPANY_ID:
      break;
    case RequestType.GET_JOBS_WITHIN_LAST_N_DAYS:
      break;
    case RequestType.ADD_JOB:
      break;
    case RequestType.UPDATE_JOB:
      break;
    case RequestType.CLOSE_JOB:
      break;
    case RequestType.REOPEN_JOB:
      break;
    case RequestType.GET_CANDIDATES:
      break;
    case RequestType.ADD_CANDIDATE:
      break;
    case RequestType.UPDATE_CANDIDATE:
      break;
    case RequestType.ADD_USER_FAVORITE_JOB:
      break;
    case RequestType.REMOVE_USER_FAVORITE_JOB:
      break;
    case RequestType.GET_USER_RECRUITER_SUBSCRIPTION:
      break;
    case RequestType.CREATE_USER_RECRUITER_SUBSCRIPTION:
      break;
    case RequestType.MANAGE_USER_RECRUITER_SUBSCRIPTION:
      break;
    case RequestType.GET_FILE:
      break;
    case RequestType.GET_MESSAGE_THREADS:
      break;
    case RequestType.GET_MESSAGES:
      break;
    case RequestType.CREATE_MESSAGE:
      break;
    case RequestType.GET_PRIVACY_POLICY_AGREEMENT:
      break;
    case RequestType.SEND_SUPPORT_MESSAGE:
      break;
    case RequestType.MAKE_PROXY_REQUEST:
      break;
    default:
      throw new Error(
        LOG_TAG +
          ': Invalid request type for handling response: ' +
          JSON.stringify(requestType, null, 4)
      );
  }

  // The ReduxStore#dispatch() calls must be made before #callback() for callback to be
  // able to process the request data.
  if (response.headers.get('content-type').includes('application/json')) {
    ReduxStore.dispatch(ReducerActions.EjfRequestData.setData(requestType.uri, respBodyJson));
  }
  ReduxStore.dispatch(
    ReducerActions.EjfRequestMetadata.setMadeAt(requestType.uri, Date.now(), true)
  );
  ReduxStore.dispatch(
    ReducerActions.EjfRequestMetadata.setIsCurrentlyBeingMade(requestType.uri, false)
  );

  if (response.headers.get('content-type').includes('application/json')) {
    callback(true, respBodyJson, respBodyJson.user_message);
  } else {
    callback(true, respBodyTextHtml);
  }

  if (AppConstants.HTTP_LOG_RESPONSE_BODY) {
    if (response.headers.get('content-type').includes('application/json')) {
      logText += '\n' + JSON.stringify(respBodyJson, null, 4);
    } else {
      logText += '\n <Text/HTML data>';
    }
  }
}
