/*
* File:
*   app-state-reducer-actions.js
*/

const General = {
    
    setCurrentVisibleScreenName: (currentVisibleScreenName) => {
        return {
            type: 'GENERAL_O_CURRENT_VISIBLE_SCREEN_NAME',
            currentVisibleScreenName: currentVisibleScreenName
        };
    },
    
    setCurrentVisibleViewName: (currentVisibleViewName) => {
        return {
            type: 'GENERAL_O_CURRENT_VISIBLE_VIEW_NAME',
            currentVisibleViewName: currentVisibleViewName
        };
    },
    
    User: {
        
        setDoesUserNeedToBeLoggedOut: (doesUserNeedToBeLoggedOut) => {
            return {
                type: 'GENERAL_S_USER_O_DOES_USER_NEED_TO_BE_LOGGED_OUT',
                doesUserNeedToBeLoggedOut: doesUserNeedToBeLoggedOut
            };
        },
        clearAll: () => {
            return {
                type: 'GENERAL_S_USER_O_CLEAR_ALL',
            };
        },
        
    },
    
}

const BackgroundTasks = {
    
    LogIn: {
        
        setIsCheckTokenExpirationBackgroundTaskRunning: (isCheckTokenExpirationBackgroundTaskRunning) => {
            return {
                type:
                        'BACKGROUND_TASKS_S_LOG_IN_O_IS_CHECK_TOKEN_EXPIRATION_BACKGROUND_TASK_RUNNING',
                isCheckTokenExpirationBackgroundTaskRunning:
                        isCheckTokenExpirationBackgroundTaskRunning
            };
        },
        
    },
    
}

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
                setIsAtLeastOneJobShiftSyncDataStorageActionSaved: setIsAtLeastOneJobShiftSyncDataStorageActionSaved,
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
    
}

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

}

const Other = {
    
    setExpoPushNotificationsToken: (expoPushNotificationsToken) => {
        return {
            type: 'OTHER_O_EXPO_PUSH_NOTIFICATIONS_TOKEN',
            expoPushNotificationsToken: expoPushNotificationsToken,
        };
    },
    
}

export default {
    General,
    BackgroundTasks,
    Screens,
    Messages,
    Other,
};
