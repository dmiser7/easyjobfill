/*
* File:
*   current-job-shifts-reducer-actions.js
*/

const addCurrentJobShifts = (currentJobShiftsRequestData) => {
    return {
        type: 'ADD_CURRENT_JOB_SHIFTS',
        payload: {
            currentJobShiftsRequestData,
        },
    };
};

const addCurrentJobShift = (currentJobShiftRequestData) => {
    return {
        type: 'ADD_CURRENT_JOB_SHIFT',
        payload: {
            currentJobShiftRequestData,
        },
    };
};

const updateCurrentJobShift = (currentJobShift) => {
    return {
        type: 'UDPATE_CURRENT_JOB_SHIFT',
        payload: {
            currentJobShift,
        },
    };
};

const removeCurrentJobShifts = (currentJobShiftId) => {
    return {
        type: 'REMOVE_CURRENT_JOB_SHIFTS',
        payload: {
            currentJobShiftId,
        },
    };
};

const updateCurrentJobShiftLoad = (currentJobShiftId, currentJobShiftLoad, updateUsingLoadId = false) => {
    return {
        type: 'UPDATE_CURRENT_JOB_SHIFT_LOAD',
        payload: {
            currentJobShiftId,
            currentJobShiftLoad,
            updateUsingLoadId,
        },
    };
};

const clearAllCurrentJobShifts = () => {
    return {
        type: 'CLEAR_ALL_CURRENT_JOB_SHIFTS',
    };
};

export default {
    addCurrentJobShifts,
    addCurrentJobShift,
    updateCurrentJobShift,
    removeCurrentJobShifts,
    updateCurrentJobShiftLoad,
    clearAllCurrentJobShifts,
};
