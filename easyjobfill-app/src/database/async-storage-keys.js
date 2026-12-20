/**
* File:
*   async-storage-keys.js
* 
* Description:
*   The AsyncStorage keys
*/

export default {
    
    Cache: {
    
        userEmailAddress: '@Cache:userEmailAddress',
        enableRememberMe: '@Cache:enableRememberMe',
        settingEnableProductionToggle: '@Cache:settingEnableProductionToggle',
        
    },
    
    Settings: {
    
        bleReadTrackingEnabledJobShiftId: '@Settings:bleReadTrackingEnabledJobShiftId',
        bleAutomaticUnloadingEnabledJobShiftId: '@Settings:bleAutomaticUnloadingEnabledJobShiftId',
        blePeripheralMinimumSignalStrength: '@Settings:blePeripheralMinimumSignalStrength',
        bleScanTimeMs: '@Settings:bleScanTimeMs',
        bleScanWaitTimeMs: '@Settings:bleScanWaitTimeMs',
        maximumUnseenTimeBeforeAutomaticUnloadMs: '@Settings:maximumUnseenTimeBeforeAutomaticUnloadMs',
        minimumDwellTimeBeforeAutomaticUnloadMs: '@Settings:minimumDwellTimeBeforeAutomaticUnloadMs',
        
    },
    
    SyncDataStorage: {
    
        actions: '@SyncDataStorage:actions',
        
    },
    
}

