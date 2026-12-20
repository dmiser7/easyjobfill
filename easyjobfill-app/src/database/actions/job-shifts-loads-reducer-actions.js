/*
* File:
*   job-shifts-loads-reducer-actions.js
*/

const addJobShiftLoads = (jobShiftId, jobShiftLoadsRequestData) => {
    return {
        type: 'ADD_JOB_SHIFT_LOADS',
        payload: {
            jobShiftId,
            jobShiftLoadsRequestData,
        },
    };
};

const removeJobShiftLoads = (jobShiftId) => {
    return {
        type: 'REMOVE_JOB_SHIFT_LOADS',
        payload: {
            jobShiftId,
        },
    };
};

export default {
    addJobShiftLoads,
    removeJobShiftLoads,
};
