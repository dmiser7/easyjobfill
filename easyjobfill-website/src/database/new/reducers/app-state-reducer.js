/*
 * File:
 *   app-state-reducer.js
 */

/**
 * Get the default state.
 */
function getDefaultState() {
  return {
    general: {
      currentVisibleScreenName: undefined,
      currentVisibleViewName: undefined,
      currentlyUsedJobId: undefined,
      currentlyUsedJobTitle: undefined,
      currentlyUsedCandidateId: undefined,
      currentlyUsedMessageThreads: undefined,
      subscriptionsAndPayments: {
        currentlyUsedSubscriptionType: undefined,
        currentlyUsedPaymentMethod: undefined,
        currentlyUsedPaymentFrequency: undefined,
        currentlyUsedPaymentAmountPaid: undefined,
      },
      user: {
        doesUserNeedToBeLoggedOut: false,
      },
    },
    cache: {
      candidateListPageLastSelectedJobId: undefined,
    },
    backgroundTasks: {
      logIn: {
        isCheckTokenExpirationBackgroundTaskRunning: false,
      },
    },
    screens: {
      home: {
        setUpJobs: undefined,
      },
      jobShiftSummary: {
        setIsAtLeastOneJobShiftSyncDataStorageActionSaved: false,
        loads: {
          setJobShift: undefined,
          onBlePeripheralsReceived: undefined,
          autoUnloadLoad: undefined,
          currentJobShift: undefined,
        },
      },
    },
    messages: {
      numUnreadMessages: 0,
      wereMessagesRead: false,
    },
    other: {
      expoPushNotificationsToken: undefined,
    },
  };
}

const reducer = (state = getDefaultState(), action) => {
  switch (action.type) {
    case 'GENERAL_O_CURRENT_VISIBLE_SCREEN_NAME':
      return {
        ...state,
        general: {
          ...state.general,
          currentVisibleScreenName: action.currentVisibleScreenName,
          user: {
            ...state.general.user,
          },
        },
      };
    case 'GENERAL_O_CURRENT_VISIBLE_VIEW_NAME':
      return {
        ...state,
        general: {
          ...state.general,
          currentVisibleViewName: action.currentVisibleViewName,
          user: {
            ...state.general.user,
          },
        },
      };
    case 'GENERAL_O_CURRENTLY_USED_JOB_ID':
      return {
        ...state,
        general: {
          ...state.general,
          currentlyUsedJobId: action.currentlyUsedJobId,
          user: {
            ...state.general.user,
          },
        },
      };
    case 'GENERAL_O_CURRENTLY_USED_JOB_TITLE':
      return {
        ...state,
        general: {
          ...state.general,
          currentlyUsedJobTitle: action.currentlyUsedJobTitle,
          user: {
            ...state.general.user,
          },
        },
      };
    case 'GENERAL_O_CURRENTLY_USED_CANDIDATE_ID':
      return {
        ...state,
        general: {
          ...state.general,
          currentlyUsedCandidateId: action.currentlyUsedCandidateId,
          user: {
            ...state.general.user,
          },
        },
      };
    case 'GENERAL_O_CURRENTLY_USED_MESSAGE_THREADS':
      return {
        ...state,
        general: {
          ...state.general,
          currentlyUsedMessageThreads: action.currentlyUsedMessageThreads,
          user: {
            ...state.general.user,
          },
        },
      };
    case 'GENERAL_S_SUBSCRIPTIONS_AND_PAYMENTS_O_CURRENTLY_USED_SUBSCRIPTION_TYPE':
      return {
        ...state,
        general: {
          ...state.general,
          subscriptionsAndPayments: {
            ...state.general.subscriptionsAndPayments,
            currentlyUsedSubscriptionType: action.currentlyUsedSubscriptionType,
          },
        },
      };
    case 'GENERAL_S_SUBSCRIPTIONS_AND_PAYMENTS_O_CURRENTLY_USED_PAYMENT_METHOD':
      return {
        ...state,
        general: {
          ...state.general,
          subscriptionsAndPayments: {
            ...state.general.subscriptionsAndPayments,
            currentlyUsedPaymentMethod: action.currentlyUsedPaymentMethod,
          },
        },
      };
    case 'GENERAL_S_SUBSCRIPTIONS_AND_PAYMENTS_O_CURRENTLY_USED_PAYMENT_FREQUENCY':
      return {
        ...state,
        general: {
          ...state.general,
          subscriptionsAndPayments: {
            ...state.general.subscriptionsAndPayments,
            currentlyUsedPaymentFrequency: action.currentlyUsedPaymentFrequency,
          },
        },
      };
    case 'GENERAL_S_SUBSCRIPTIONS_AND_PAYMENTS_O_CURRENTLY_USED_PAYMENT_AMOUNT_PAID':
      return {
        ...state,
        general: {
          ...state.general,
          subscriptionsAndPayments: {
            ...state.general.subscriptionsAndPayments,
            currentlyUsedPaymentAmountPaid: action.currentlyUsedPaymentAmountPaid,
          },
        },
      };
    case 'GENERAL_S_USER_O_DOES_USER_NEED_TO_BE_LOGGED_OUT':
      return {
        ...state,
        general: {
          ...state.general,
          user: {
            ...state.general.user,
            doesUserNeedToBeLoggedOut: action.doesUserNeedToBeLoggedOut,
          },
        },
      };
    case 'GENERAL_S_USER_O_CLEAR_ALL':
      return {
        ...state,
        general: {
          ...state.general,
          user: {
            ...getDefaultState().general.user,
          },
        },
      };
    case 'CACHE_O_CANDIDATE_LIST_PAGE_LAST_SELECTED_JOB_ID':
      return {
        ...state,
        cache: {
          ...state.cache,
          candidateListPageLastSelectedJobId: action.candidateListPageLastSelectedJobId,
        },
      };
    case 'BACKGROUND_TASKS_S_LOG_IN_O_IS_CHECK_TOKEN_EXPIRATION_BACKGROUND_TASK_RUNNING':
      return {
        ...state,
        backgroundTasks: {
          ...state.backgroundTasks,
          logIn: {
            ...state.backgroundTasks.logIn,
            isCheckTokenExpirationBackgroundTaskRunning:
              action.isCheckTokenExpirationBackgroundTaskRunning,
          },
        },
      };
    case 'SCREENS_S_HOME_O_SET_FUNCTIONS':
      return {
        ...state,
        screens: {
          ...state.screens,
          home: {
            ...state.screens.home,
            setUpJobs: action.setUpJobs,
          },
        },
      };
    case 'SCREENS_S_JOB_SHIFT_SUMMARY_O_SET_FUNCTIONS':
      return {
        ...state,
        screens: {
          ...state.screens,
          jobShiftSummary: {
            ...state.screens.jobShiftSummary,
            setIsAtLeastOneJobShiftSyncDataStorageActionSaved:
              action.setIsAtLeastOneJobShiftSyncDataStorageActionSaved,
          },
        },
      };
    case 'SCREENS_S_JOB_SHIFT_SUMMARY_S_LOADS_O_SET_FUNCTIONS':
      return {
        ...state,
        screens: {
          ...state.screens,
          jobShiftSummary: {
            ...state.screens.jobShiftSummary,
            loads: {
              ...state.screens.jobShiftSummary.loads,
              setJobShift: action.setJobShift,
              onBlePeripheralsReceived: action.onBlePeripheralsReceived,
              autoUnloadLoad: action.autoUnloadLoad,
            },
          },
        },
      };
    case 'MESSAGES_O_NUM_UNREAD_MESSAGES':
      return {
        ...state,
        messages: {
          ...state.messages,
          numUnreadMessages: action.numUnreadMessages,
        },
      };
    case 'MESSAGES_O_SET_WERE_MESSAGES_READ':
      return {
        ...state,
        messages: {
          ...state.messages,
          wereMessagesRead: action.wereMessagesRead,
        },
      };
    case 'OTHER_O_EXPO_PUSH_NOTIFICATIONS_TOKEN':
      return {
        ...state,
        other: { ...state.other, expoPushNotificationsToken: action.expoPushNotificationsToken },
      };
    default:
      return state;
  }
};

export default reducer;
