/*
* File:
*   regulation-constants.js
* 
* Description:
*   Regulation constants
*/

export default {
    
    USER_TOKEN_EXPIRATION_CHECK_INTERVAL_MS: 120000, // 120000 ms = 2 minutes
    USER_TOKEN_REFRESH_THRESHOLD_MS: 780000, // 780000 ms = 13 minutes
    USER_TOKEN_EXPIRATION_THRESHOLD_MS: 900000, // 900000 ms = 15 minutes
    USER_TOKEN_EXPIRATION_CHECK_MS: 30000, // 30000 ms = 30 seconds
    
    DataRefreshRates: {
    
        /**
        * Log HTTP response bodies.
        */
        JOB_SHIFT_REFRESH_RATE_MS: 60000, // 60000 ms = 1 minute
        JOB_SHIFT_LOAD_REFRESH_RATE_MS: 240000, // 240000 ms = 4 minutes
        
    },
    
    Ble: {
        
        /*
            Setting any of these variables in a job shift's settings screen will
            override their values here.
        */
    
        /**
        * The interval time between check stored tags
        */
        TIMER_SCAN_BLE_AND_CHECK_TAGS_INTERVAL_MS: 9000,
        /**
        * The BLE scan time
        * Must be less than or equal to TIMER_SCAN_BLE_AND_CHECK_TAGS_INTERVAL_MS.
        */
        SCAN_TIME_MS: 8000,
        /**
        * The interval time between cleaning up database stored BLE peripherals
        */
        PERIPHERAL_CLEAN_UP_INTERVAL_MS: 1500000, // 1500000 ms = 15 minutes
        /**
        * The minimum dwell time before unloading a truck
        */
        MINIMUM_DWELL_TIME_BEFORE_AUTOMATIC_UNLOAD_MS: 120000, // 120000 ms = 2 minutes
        /**
        * The maximum time for a truck to be unseen before unloading it
        */
        MINIMUM_UNSEEN_TIME_BEOFRE_AUTOMATIC_UNLOAD_MS: 40000, // 40000 ms = 40 seconds
        /**
        * The minimum signal strength allowed for a BLE peripheral to be
        * recognized
        */
        MINIMUM_SIGNAL_STRENGTH: 0, // 0 - 100
        
    },
    
    SyncDataStorage: {
    
        /**
        * The maximum age in days that sync data storage actions are kept in the database.
        * Notes:
        *   A single action takes up an average of 4 KB in the database unless it contains a
        *   picture. If it does, it takes up about 300 KB.
        * 
        *   AsyncStorage has a maximum limit of 6 MB on Android unless otherwise specified
        *   in android/gradle.properties.
        */
        ACTIONS_MAX_AGE_DAYS: 30,
        
    },
    
}
