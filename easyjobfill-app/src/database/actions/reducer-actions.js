/*
* File:
*   reducer-actions.js
* 
* Description:
*   All the reducer actions
*/

import AppStateReducerActions from './app-state-reducer-actions';
import CurrentJobShiftsReducerActions from './current-job-shifts-reducer-actions';
import RecentJobShiftsReducerActions from './recent-job-shifts-reducer-actions';
import ScheduledJobShiftsReducerActions from './scheduled-job-shifts-reducer-actions';
import CurrentJobShiftsMetadataReducerActions from './current-job-shifts-metadata-reducer-actions';
import EjfRequestDataReducerActions from './easyjobfill-request-data-reducer-actions';
import EjfRequestMetadataReducerActions from './easyjobfill-request-metadata-reducer-actions';

export default {
    
    AppState: AppStateReducerActions,
    CurrentJobShifts: CurrentJobShiftsReducerActions,
    RecentJobShifts: RecentJobShiftsReducerActions,
    ScheduledJobShifts: ScheduledJobShiftsReducerActions,
    CurrentJobShiftsMetadata: CurrentJobShiftsMetadataReducerActions,
    EjfRequestData: EjfRequestDataReducerActions,
    EjfRequestMetadata: EjfRequestMetadataReducerActions,
    
}
