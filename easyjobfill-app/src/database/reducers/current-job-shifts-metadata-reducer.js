/*
* File:
*   current-job-shifts-metadata-reducer.js
*/

import {LocationUtils} from '../../utils';

const reducer = (state = {}, action) => {
    switch (action.type) {
        case 'ADD_CURRENT_JOB_SHIFT_METADATA':
            if (action.payload.currentJobShiftRequestData.data.length > 0) {
                let jobShiftsMetadataJson = { ...state };
                let jobShift = action.payload.currentJobShiftRequestData.data[0];
                if (typeof state[jobShift.job_shift_id.toString()] === 'undefined' &&
                        typeof jobShift.loads !== 'undefined' && jobShift.loads.length > 0) {
                    let metadata = {
                        loadsFirstSeenDate: new Date(),
                    };
                    let userLoct = action.payload.userLocation;
                    if (typeof userLoct !== 'undefined') {
                        metadata.loadsFirstSeenLatitude = userLoct.latitude;
                        metadata.loadsFirstSeenLongitude = userLoct.longitude;
                        metadata.loadsFirstSeenLocationAccuracyMeters = userLoct.accuracy;
                    }
                    jobShiftsMetadataJson = {
                        ...jobShiftsMetadataJson,
                        [jobShift.job_shift_id.toString()]: metadata,
                    }
                    return {
                        ...jobShiftsMetadataJson,
                    };
                } else {
                    return state;
                }
            } else {
                // Return state to prevent overwriting the database if the current job shifts
                // request data array is empty.
                return state;
            }
        default:
            return state;
    }
};

export default reducer;
