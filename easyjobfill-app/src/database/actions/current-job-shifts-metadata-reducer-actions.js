/*
* File:
*   current-job-shifts-metadata-reducer-actions.js
*/

const addCurrentJobShiftMetadata = (currentJobShiftRequestData, userLocation) => {
    return {
        type: 'ADD_CURRENT_JOB_SHIFT_METADATA',
        payload: {
            currentJobShiftRequestData,
            userLocation,
        },
    };
};

export default {
    addCurrentJobShiftMetadata,
};
