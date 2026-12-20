/*
* File:
*   recent-job-shifts-reducer-actions.js
*/

const addRecentJobShifts = (recentJobShiftsRequestData) => {
    return {
        type: 'ADD_RECENT_JOB_SHIFTS',
        payload: {
            recentJobShiftsRequestData,
        },
    };
};

const addRecentJobShift = (recentJobShiftRequestData) => {
    return {
        type: 'ADD_RECENT_JOB_SHIFT',
        payload: {
            recentJobShiftRequestData,
        },
    };
};

const updateRecentJobShift = (recentJobShift) => {
    return {
        type: 'UPDATE_RECENT_JOB_SHIFT',
        payload: {
            recentJobShift,
        },
    };
};

const removeRecentJobShifts = (recentJobShiftId) => {
    return {
        type: 'REMOVE_RECENT_JOB_SHIFTS',
        payload: {
            recentJobShiftId,
        },
    };
};

const updateRecentJobShiftLoad = (recentJobShiftId, recentJobShiftLoad, updateUsingLoadId = false) => {
    return {
        type: 'UPDATE_RECENT_JOB_SHIFT_LOAD',
        payload: {
            recentJobShiftId,
            recentJobShiftLoad,
            updateUsingLoadId,
        },
    };
};

export default {
    addRecentJobShifts,
    addRecentJobShift,
    updateRecentJobShift,
    removeRecentJobShifts,
    updateRecentJobShiftLoad,
};
