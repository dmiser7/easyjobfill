/*
 * File:
 *   app-state-reducer-actions.js
 */

const General = {
  setCurrentVisibleScreenName: (currentVisibleScreenName) => {
    return {
      type: 'GENERAL_O_CURRENT_VISIBLE_SCREEN_NAME',
      currentVisibleScreenName: currentVisibleScreenName,
    };
  },

  setCurrentVisibleViewName: (currentVisibleViewName) => {
    return {
      type: 'GENERAL_O_CURRENT_VISIBLE_VIEW_NAME',
      currentVisibleViewName: currentVisibleViewName,
    };
  },

  setCurrentlyUsedJobId: (currentlyUsedJobId) => {
    return {
      type: 'GENERAL_O_CURRENTLY_USED_JOB_ID',
      currentlyUsedJobId: currentlyUsedJobId,
    };
  },

  setCurrentlyUsedJobTitle: (currentlyUsedJobTitle) => {
    return {
      type: 'GENERAL_O_CURRENTLY_USED_JOB_TITLE',
      currentlyUsedJobTitle: currentlyUsedJobTitle,
    };
  },

  setCurrentlyUsedCandidateId: (currentlyUsedCandidateId) => {
    return {
      type: 'GENERAL_O_CURRENTLY_USED_CANDIDATE_ID',
      currentlyUsedCandidateId: currentlyUsedCandidateId,
    };
  },

  setCurrentlyUsedMessageThreads: (currentlyUsedMessageThreads) => {
    return {
      type: 'GENERAL_O_CURRENTLY_USED_MESSAGE_THREADS',
      currentlyUsedMessageThreads: currentlyUsedMessageThreads,
    };
  },

  SubscriptionsAndPayments: {
    setCurrentlyUsedSubscriptionType: (currentlyUsedSubscriptionType) => {
      return {
        type: 'GENERAL_S_SUBSCRIPTIONS_AND_PAYMENTS_O_CURRENTLY_USED_SUBSCRIPTION_TYPE',
        currentlyUsedSubscriptionType: currentlyUsedSubscriptionType,
      };
    },

    setCurrentlyUsedPaymentMethod: (currentlyUsedPaymentMethod) => {
      return {
        type: 'GENERAL_S_SUBSCRIPTIONS_AND_PAYMENTS_O_CURRENTLY_USED_PAYMENT_METHOD',
        currentlyUsedPaymentMethod: currentlyUsedPaymentMethod,
      };
    },

    setCurrentlyUsedPaymentFrequency: (currentlyUsedPaymentFrequency) => {
      return {
        type: 'GENERAL_S_SUBSCRIPTIONS_AND_PAYMENTS_O_CURRENTLY_USED_PAYMENT_FREQUENCY',
        currentlyUsedPaymentFrequency: currentlyUsedPaymentFrequency,
      };
    },

    setCurrentlyUsedPaymentAmountPaid: (currentlyUsedPaymentAmountPaid) => {
      return {
        type: 'GENERAL_S_SUBSCRIPTIONS_AND_PAYMENTS_O_CURRENTLY_USED_PAYMENT_AMOUNT_PAID',
        currentlyUsedPaymentAmountPaid: currentlyUsedPaymentAmountPaid,
      };
    },
  },

  User: {
    setDoesUserNeedToBeLoggedOut: (doesUserNeedToBeLoggedOut) => {
      return {
        type: 'GENERAL_S_USER_O_DOES_USER_NEED_TO_BE_LOGGED_OUT',
        doesUserNeedToBeLoggedOut: doesUserNeedToBeLoggedOut,
      };
    },
    clearAll: () => {
      return {
        type: 'GENERAL_S_USER_O_CLEAR_ALL',
      };
    },
  },
};

const Cache = {
  setCandidateListPageLastSelectedJobId: (candidateListPageLastSelectedJobId) => {
    return {
      type: 'CACHE_O_CANDIDATE_LIST_PAGE_LAST_SELECTED_JOB_ID',
      candidateListPageLastSelectedJobId: candidateListPageLastSelectedJobId,
    };
  },
};

const BackgroundTasks = {
  LogIn: {
    setIsCheckTokenExpirationBackgroundTaskRunning: (
      isCheckTokenExpirationBackgroundTaskRunning
    ) => {
      return {
        type: 'BACKGROUND_TASKS_S_LOG_IN_O_IS_CHECK_TOKEN_EXPIRATION_BACKGROUND_TASK_RUNNING',
        isCheckTokenExpirationBackgroundTaskRunning: isCheckTokenExpirationBackgroundTaskRunning,
      };
    },
  },
};

const Screens = {
  Home: {
    setFunctions: (setUpJobs) => {
      return {
        type: 'SCREENS_S_HOME_O_SET_FUNCTIONS',
        setUpJobs: setUpJobs,
      };
    },
  },

  JobShiftSummary: {
    setFunctions: (setIsAtLeastOneJobShiftSyncDataStorageActionSaved) => {
      return {
        type: 'SCREENS_S_JOB_SHIFT_SUMMARY_O_SET_FUNCTIONS',
        setIsAtLeastOneJobShiftSyncDataStorageActionSaved:
          setIsAtLeastOneJobShiftSyncDataStorageActionSaved,
      };
    },

    Loads: {
      setFunctions: (setJobShift, onBlePeripheralsReceived, autoUnloadLoad) => {
        return {
          type: 'SCREENS_S_JOB_SHIFT_SUMMARY_S_LOADS_O_SET_FUNCTIONS',
          setJobShift: setJobShift,
          onBlePeripheralsReceived: onBlePeripheralsReceived,
          autoUnloadLoad: autoUnloadLoad,
        };
      },
    },
  },
};

const Messages = {
  setNumUnreadMessages: (numUnreadMessages) => {
    return {
      type: 'MESSAGES_O_NUM_UNREAD_MESSAGES',
      numUnreadMessages: numUnreadMessages,
    };
  },
  setWereMessagesRead: (wereMessagesRead) => {
    return {
      type: 'MESSAGES_O_SET_WERE_MESSAGES_READ',
      wereMessagesRead: wereMessagesRead,
    };
  },
};

const Other = {
  setExpoPushNotificationsToken: (expoPushNotificationsToken) => {
    return {
      type: 'OTHER_O_EXPO_PUSH_NOTIFICATIONS_TOKEN',
      expoPushNotificationsToken: expoPushNotificationsToken,
    };
  },
};

export default {
  General,
  Cache,
  BackgroundTasks,
  Screens,
  Messages,
  Other,
};
