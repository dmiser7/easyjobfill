/*
File:
    rest-constants.js
    
Description:
    REST constants
*/

import { DevelopmentConstants } from 'src/constants';

let BASE_URL = 'https://easyjobfill.com:443/api';
if (DevelopmentConstants.ENABLE_DEVELOPMENT_MODE) {
  BASE_URL = 'http://localhost:8080';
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
    GET_USER_DATA: '/users/<userId>/<userAccountType>/get_data',
    ADD_AND_LOG_IN_USER: '/users/<userAccountType>',
    UPDATE_USER: '/users/<userId>/<userAccountType>',
    UPDATE_USER_USING_VERIFICATION_CODE:
      '/users/<userId>/<userAccountType>?verificationCode=<>&verificationUserEmailAddress=<>',
    DELETE_USER:
      '/users/<userId>/<userAccountType>?userName=<userName>&userPassword=<userPassword>',
    SEARCH_USERS_BY_NAME: '/users/search_by_name/<searchQuery>/<userId>/<userAccountType>',
    REQUEST_NEW_EMAIL_ADDRESS_VERIFICATION_CODE:
      '/verification/phone_number_and_email_address_codes/<userNameOrEmailAddress>/<userAccountType>',
    VERIFY_NEW_EMAIL_ADDRESS_VERIFICATION_CODE:
      '/verification/phone_number_and_email_address_codes/<userNameOrEmailAddress>/<userAccountType>',
    GET_ALL_APPLICATION_USERS: '/companies/all',
    GET_JOBS_BY_COMPANY_ID: '/jobs/<companyId>/<userId>/<userAccountType>',
    GET_JOBS_WITHIN_LAST_N_DAYS: '/jobs/<lastNDays>/<userId>/<userAccountType>',
    ADD_JOB: '/jobs/<userId>/<userAccountType>',
    CLOSE_JOB: '/jobs/<jobId>/<userId>/close',
    REOPEN_JOB: '/jobs/<jobId>/<userId>/reopen',
    UPDATE_JOB: '/jobs/<jobId>/<userId>',
    GET_CANDIDATES: '/candidates/<userId>/<userAccountType>',
    ADD_CANDIDATE: '/candidates/<userId>/<userAccountType>',
    UPDATE_CANDIDATE: '/candidates/<jobId>/<candidateId>/<userId>/<userAccountType>',
    ADD_USER_FAVORITE_JOB: '/users/favorites/<jobId>/<userId>/<userAccountType>',
    REMOVE_USER_FAVORITE_JOB: '/users/favorites/<jobId>/<userId>/<userAccountType>',
    GET_USER_RECRUITER_SUBSCRIPTION: '/user_recruiter_subscriptions/get/<userId>',
    CREATE_USER_RECRUITER_SUBSCRIPTION: '/user_recruiter_subscriptions/create/<userId>',
    MANAGE_USER_RECRUITER_SUBSCRIPTION: '/user_recruiter_subscriptions/<userId>',
    GET_FILE: '/files/<usedId>/<fileAccessCode>',
    UPLOAD_FILE: '/files/<usedId>',
    GET_MESSAGE_THREADS: '/messages/threads/<userId>/<userAccountType>',
    GET_MESSAGES: '/messages/<messageThreadId>/<userId>/<userAccountType>',
    CREATE_MESSAGE: '/messages/<senderUserId>/<senderUserAccountType>',
    GET_PRIVACY_POLICY_AGREEMENT: '/agreements/privacy_policy',
    SEND_SUPPORT_MESSAGE: '/contact_us/send_support_message',
    MAKE_PROXY_REQUEST:
      '/request_proxy/<userId>/<userAccountType>?httpMethod=<httpMethod>&url=<url>',
    MAKE_MULTIPLE_PROXIED_REQUESTS: '/request_proxy/<userId>/<userAccountType>',

    createLogInRequestUri: (userAccountType) => {
      return '/users/' + userAccountType + '/log_in';
    },
    createGetUserDataRequestUri: (userId, userAccountType) => {
      return '/users/' + userId + '/' + userAccountType + '/get_data';
    },
    createAddAndLogInUserRequestUri: (userAccountType, expoPushNotificationsToken) => {
      return (
        '/users/' + userAccountType + '?expoPushNotificationsToken=' + expoPushNotificationsToken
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
    createDeleteUserAccountRequestUri: (userId, userAccountType, userName, userPassword) => {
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
    createSearchUsersByNameRequestUri: (searchQuery, userId, userAccountType) => {
      return '/users/search_by_name/' + searchQuery + '/' + +userId + '/' + userAccountType;
    },
    createRequestEmailAddressVerificationCodeRequestUri: (userName, userAccountType) => {
      return (
        '/verification/phone_number_and_email_address_codes/' + userName + '/' + userAccountType
      );
    },
    createVerifyEmailAddressVerificationCodeRequestUri: (userEmailAddress, verificationCode) => {
      return (
        '/verification/phone_number_and_email_address_codes/' +
        userEmailAddress +
        '/' +
        verificationCode
      );
    },
    createGetJobsByCompanyIdRequestUri: (companyId, userId, userAccountType) => {
      return '/jobs/by_company_id/' + companyId + '/' + +userId + '/' + userAccountType;
    },
    createGetJobsWithinLastNDaysRequestUri: (lastNDays, userId, userAccountType) => {
      return '/jobs/last_n_days/' + lastNDays + '/' + +userId + '/' + userAccountType;
    },
    createAddJobRequestUri: (userId, userAccountType) => {
      return '/jobs/' + userId + '/' + userAccountType;
    },
    createUpdateJobRequestUri: (jobId, userId, userAccountType) => {
      return '/jobs/' + jobId + '/' + userId + '/' + userAccountType + '/update';
    },
    createCloseJobRequestUri: (jobId, userId, userAccountType) => {
      return '/jobs/' + jobId + '/' + userId + '/' + userAccountType + '/close';
    },
    createReopenJobRequestUri: (jobId, userId, userAccountType) => {
      return '/jobs/' + jobId + '/' + userId + '/' + userAccountType + '/reopen';
    },
    createGetCandidatesRequestUri: (userId, userAccountType) => {
      return '/candidates/' + userId + '/' + userAccountType;
    },
    createAddCandidateRequestUri: (userId, userAccountType) => {
      return '/candidates/' + userId + '/' + userAccountType;
    },
    createUpdateCandidateRequestUri: (candidateId, userId, userAccountType) => {
      return '/candidates/' + candidateId + '/' + userId + '/' + userAccountType;
    },
    createAddUserFavoriteJobRequestUri: (jobId, userId, userAccountType) => {
      return '/users/favorites/jobs/' + jobId + '/' + userId + '/' + userAccountType;
    },
    createRemoveUserFavoriteJobRequestUri: (jobId, userId, userAccountType) => {
      return '/users/favorites/jobs/' + jobId + '/' + userId + '/' + userAccountType;
    },
    createGetUserRecruiterSubscriptionRequestUri: (userId) => {
      return '/user_recruiter_subscriptions/get/' + userId;
    },
    createCreateUserRecruiterSubscriptionRequestUri: (userId) => {
      return '/user_recruiter_subscriptions/create/' + userId;
    },
    createManageUserRecruiterSubscriptionRequestUri: (userId) => {
      return '/user_recruiter_subscriptions/' + userId;
    },
    createGetFileRequestUri: (userId, fileAccessCode) => {
      return '/files/' + userId + '/' + fileAccessCode;
    },
    createUploadFileRequestUri: (userId) => {
      return '/files/' + userId;
    },
    createGetMessageThreadsRequestUri: (userId, userAccountType) => {
      return '/messages/threads/' + userId + '/' + userAccountType;
    },
    createGetMessageThreadMessagesRequestUri: (messageThreadId, userId, userAccountType) => {
      return '/messages/' + messageThreadId + '/' + userId + '/' + userAccountType;
    },
    createCreateMessageRequestUri: (senderUserId, senderUserAccountType) => {
      return '/messages/' + senderUserId + '/' + senderUserAccountType;
    },
    createGetPrivacyPolicyAgreementRequestUri: () => {
      return '/agreements/privacy_policy';
    },
    createContactUsSendSupportMessageRequestUri: () => {
      return '/contact_us/send_support_message';
    },
    createMakeProxyRequestRequestUri: (userId, userAccountType, httpMethod, url) => {
      let finalUrl =
        '/request_proxy/' + userId + '/' + userAccountType + '?httpMethod=' + httpMethod;
      finalUrl += '&url=' + url;
      return finalUrl;
    },
    createMakeMultipleProxiedRequestsRequestUri: (userId, userAccountType) => {
      return '/request_proxy/multiple/' + userId + '/' + userAccountType;
    },
  },
};
