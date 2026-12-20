/*
* File:
*   scheduled-job-shifts-reducer-actions.js
*/

const addScheduledJobShifts = (scheduledJobShiftsRequestData) => {
    return {
        type: 'ADD_SCHEDULED_JOB_SHIFTS',
        payload: {
            scheduledJobShiftsRequestData,
        },
    };
};

const addScheduledJobShift = (scheduledJobShiftRequestData) => {
    return {
        type: 'ADD_SCHEDULED_JOB_SHIFT',
        payload: {
            scheduledJobShiftRequestData,
        },
    };
};

const updateScheduledJobShift = (scheduledJobShift) => {
    return {
        type: 'UPDATE_SCHEDULED_JOB_SHIFT',
        payload: {
            scheduledJobShift,
        },
    };
};

const removeScheduledJobShifts = (scheduledJobShiftId) => {
    return {
        type: 'REMOVE_SCHEDULED_JOB_SHIFTS',
        payload: {
            scheduledJobShiftId,
        },
    };
};

const updateScheduledJobShiftLoad = (scheduledJobShiftId, scheduledJobShiftLoad, updateUsingLoadId = false) => {
    return {
        type: 'UPDATE_SCHEDULED_JOB_SHIFT_LOAD',
        payload: {
            scheduledJobShiftId,
            scheduledJobShiftLoad,
            updateUsingLoadId,
        },
    };
};

export default {
    addScheduledJobShifts,
    addScheduledJobShift,
    updateScheduledJobShift,
    removeScheduledJobShifts,
    updateScheduledJobShiftLoad,
};
