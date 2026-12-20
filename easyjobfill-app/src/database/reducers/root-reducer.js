/*
* File:
*   root-reducer.js
* 
* Description:
*   The Redux root reducer
*/

import { combineReducers } from 'redux';
import AppStateReducer from './app-state-reducer';
import CurrentJobShiftsReducer from './current-job-shifts-reducer';
import RecentJobShiftsReducer from './recent-job-shifts-reducer';
import ScheduledJobShiftsReducer from './scheduled-job-shifts-reducer';
import CurrentJobShiftsMetadataReducer from './current-job-shifts-metadata-reducer';
import EjfRequestDataReducer from './easyjobfill-request-data-reducer';
import EjfRequestMetadataReducer from './easyjobfill-request-metadata-reducer';

const rootReducer = combineReducers({
    
    appState: AppStateReducer,
    currentJobShifts: CurrentJobShiftsReducer,
    recentJobShifts: RecentJobShiftsReducer,
    scheduledJobShifts: ScheduledJobShiftsReducer,
    recentJobShifts: RecentJobShiftsReducer,
    scheduledJobShifts: ScheduledJobShiftsReducer,
    currentJobShiftsMetadata: CurrentJobShiftsMetadataReducer,
    ejfRequestData: EjfRequestDataReducer,
    ejfRequestMetadata: EjfRequestMetadataReducer,
    
});

export default rootReducer;
