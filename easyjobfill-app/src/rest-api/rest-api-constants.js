/*
File:
    rest-api-constants.js
    
Description:
    REST API constants
*/

import { DevelopmentConstants } from '../constants';

let BASE_URL = 'https://easyjobfill.com:443/api';
if (DevelopmentConstants.ENABLE_DEVELOPMENT_MODE) {
  BASE_URL = 'http://45.89.53.113:8080';
}

export default {
  BASE_URL: BASE_URL,
  DEFAULT_REQUEST_HEADERS: {
    'Content-Type': 'application/json',
  },
  HTTP_REQUEST_TIMEOUT_MS: 15000,
  AGREEMENTS_ENDPOINT_AUTHORIZATION_KEY: '6TYQ9uRfVAWJBnUewUbPuJWaB7',

  RequestUris: {
    LOG_IN_USER: '/users/<userAccountType>/log_in',
    ADD_AND_LOG_IN_USER: '/users/<userAccountType>',
    UPDATE_USER: '/users/<userId>/<userAccountType>',
    UPDATE_USER_USING_VERIFICATION_CODE:
      '/users/<userId>/<userAccountType>?verificationCode=<>&verificationUserEmailAddress=<>',
    DELETE_USER:
      '/users/<userId>/<userAccountType>?userName=<userName>&userPassword=<userPassword>',
    SEARCH_USERS_BY_NAME:
      '/users/search_by_name/<searchQuery>/<userId>/<userAccountType>',
    REQUEST_NEW_EMAIL_ADDRESS_VERIFICATION_CODE:
      '/verification/phone_number_and_email_address_codes/<userNameOrEmailAddress>/<userAccountType>',
    VERIFY_NEW_EMAIL_ADDRESS_VERIFICATION_CODE:
      '/verification/phone_number_and_email_address_codes/<userNameOrEmailAddress>/<userAccountType>',
    GET_JOBS_BY_COMPANY_ID: '/jobs/<companyId>/<userId>/<userAccountType>',
    GET_JOBS_WITHIN_LAST_N_DAYS: '/jobs/<lastNDays>/<userId>/<userAccountType>',
    ADD_JOB: '/jobs/<userId>/<userAccountType>',
    CLOSE_JOB: '/jobs/<jobId>/<userId>/close',
    REOPEN_JOB: '/jobs/<jobId>/<userId>/reopen',
    UPDATE_JOB: '/jobs/<jobId>/<userId>',
    GET_CANDIDATES: '/candidates/<userId>/<userAccountType>',
    ADD_CANDIDATE: '/candidates/<userId>/<userAccountType>',
    UPDATE_CANDIDATE:
      '/candidates/<jobId>/<candidateId>/<userId>/<userAccountType>',
    ADD_USER_FAVORITE_JOB:
      '/users/favorites/<jobId>/<userId>/<userAccountType>',
    REMOVE_USER_FAVORITE_JOB:
      '/users/favorites/<jobId>/<userId>/<userAccountType>',
    GET_FILE: '/files/<usedId>/<fileType>/<fileAccessCode>',
    UPLOAD_FILE: '/files/<usedId>',
    GET_MESSAGE_THREADS: '/messages/threads/<userId>/<userAccountType>',
    GET_MESSAGES: '/messages/<messageThreadId>/<userId>/<userAccountType>',
    CREATE_MESSAGE: '/messages/<senderUserId>/<senderUserAccountType>',
    GET_PRIVACY_POLICY_AGREEMENT: '/agreements/privacy_policy',

    createLogInRequestUri: (userAccountType, expoPushNotificationsToken) => {
      return '/users/' +  userAccountType + '/log_in?expoPushNotificationsToken=' + expoPushNotificationsToken;
    },
    createAddAndLogInUserRequestUri: (
      userAccountType,
      expoPushNotificationsToken
    ) => {
      return (
        '/users/' +
        userAccountType +
        '?expoPushNotificationsToken=' +
        expoPushNotificationsToken
      );
    },
    createUpdateUserRequestUri: (userId, userAccountType) => {
      return '/users/' + userId + '/' + userAccountType;
    },
    createUpdateUserUsingVerificationCodeRequestUri: (
      userAccountType,
      verificationCode,
      verificationUserEmailAddress
    ) => {
      return (
        '/users/0/' +
        userAccountType +
        '?verificationCode=' +
        verificationCode +
        '&verificationUserEmailAddress=' +
        verificationUserEmailAddress
      );
    },
    createDeleteUserAccountRequestUri: (
      userId,
      userAccountType,
      userName,
      userPassword
    ) => {
      return (
        '/users/' +
        userId +
        '/' +
        userAccountType +
        '?userName=' +
        userName +
        '&userPassword=' +
        userPassword
      );
    },
    createSearchUsersByNameRequestUri: (
      searchQuery,
      userId,
      userAccountType
    ) => {
      return (
        '/users/search_by_name/' +
        searchQuery +
        '/' +
        +userId +
        '/' +
        userAccountType
      );
    },
    createRequestEmailAddressVerificationCodeRequestUri: (
      userName,
      userAccountType
    ) => {
      return (
        '/verification/phone_number_and_email_address_codes/' +
        userName +
        '/' +
        userAccountType
      );
    },
    createVerifyEmailAddressVerificationCodeRequestUri: (
      userEmailAddress,
      verificationCode
    ) => {
      return (
        '/verification/phone_number_and_email_address_codes/' +
        userEmailAddress +
        '/' +
        verificationCode
      );
    },
    createGetJobsByCompanyIdRequestUri: (
      companyId,
      userId,
      userAccountType
    ) => {
      return (
        '/jobs/by_company_id/' +
        companyId +
        '/' +
        +userId +
        '/' +
        userAccountType
      );
    },
    createGetJobsWithinLastNDaysRequestUri: (
      lastNDays,
      userId,
      userAccountType
    ) => {
      return (
        '/jobs/last_n_days/' + lastNDays + '/' + +userId + '/' + userAccountType
      );
    },
    createAddJobRequestUri: (userId, userAccountType) => {
      return '/jobs/' + userId + '/' + userAccountType;
    },
    createUpdateJobRequestUri: (jobId, userId, userAccountType) => {
      return (
        '/jobs/' + jobId + '/' + userId + '/' + userAccountType + '/update'
      );
    },
    createCloseJobRequestUri: (jobId, userId) => {
      return '/jobs/' + jobId + '/' + userId + '/close';
    },
    createReopenJobRequestUri: (jobId, userId) => {
      return '/jobs/' + jobId + '/' + userId + '/reopen';
    },
    createGetCandidatesRequestUri: (userId, userAccountType) => {
      return '/candidates/' + userId + '/' + userAccountType;
    },
    createAddCandidateRequestUri: (userId, userAccountType) => {
      return '/candidates/' + userId + '/' + userAccountType;
    },
    createUpdateCandidateRequestUri: (candidateId, userId, userAccountType) => {
      return (
        '/candidates/' + candidateId + '/' + userId + '/' + userAccountType
      );
    },
    createAddUserFavoriteJobRequestUri: (jobId, userId, userAccountType) => {
      return (
        '/users/favorites/jobs/' + jobId + '/' + userId + '/' + userAccountType
      );
    },
    createRemoveUserFavoriteJobRequestUri: (jobId, userId, userAccountType) => {
      return (
        '/users/favorites/jobs/' + jobId + '/' + userId + '/' + userAccountType
      );
    },
    createGetFileRequestUri: (userId, fileType, fileAccessCode) => {
      return '/files/' + userId + '/' + fileType + '/' + fileAccessCode;
    },
    createUploadFileRequestUri: (userId) => {
      return '/files/' + userId;
    },
    createGetMessageThreadsRequestUri: (userId, userAccountType) => {
      return '/messages/threads/' + userId + '/' + userAccountType;
    },
    createGetMessageThreadMessagesRequestUri: (
      messageThreadId,
      userId,
      userAccountType
    ) => {
      return (
        '/messages/' + messageThreadId + '/' + userId + '/' + userAccountType
      );
    },
    createCreateMessageRequestUri: (senderUserId, senderUserAccountType) => {
      return '/messages/' + senderUserId + '/' + senderUserAccountType;
    },
  },
};
