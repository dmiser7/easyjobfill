/*
* File:
*   recent-job-shifts-reducer.js
*/

const reducer = (state = {}, action) => {
    switch (action.type) {
        case 'ADD_RECENT_JOB_SHIFTS':
            let jobShiftsJson = {};
            for (let i = 0;
                    i < action.payload.recentJobShiftsRequestData.data.length; i++) {
                let jobShift = action.payload.recentJobShiftsRequestData.data[i];
                jobShiftsJson = {
                    ...jobShiftsJson,
                    [jobShift.job_shift_id]: jobShift,
                }
            }
            return {
                ...jobShiftsJson,
            };
        case 'ADD_RECENT_JOB_SHIFT':
            let recentJobShift = action.payload.recentJobShiftRequestData.data[0];
            return {
                ...state,
                [recentJobShift.job_shift_id]: recentJobShift,
            };
        case 'UPDATE_RECENT_JOB_SHIFT':
            recentJobShift = action.payload.recentJobShift;
            return {
                ...state,
                [recentJobShift.job_shift_id]: recentJobShift,
            };
        case 'REMOVE_RECENT_JOB_SHIFTS':
            let newState = {
                ...state,
                [action.payload.recentJobShiftId]: undefined,
            };
            return newState;
        case 'UPDATE_RECENT_JOB_SHIFT_LOAD':
            let recentJobShiftId = action.payload.recentJobShiftId;
            let newRecentJobShiftLoad = action.payload.recentJobShiftLoad;
            recentJobShift = state[recentJobShiftId];
            let newRecentJobShiftLoads = [];
            for (const oldJobShiftLoad of recentJobShift.loads) {
                if (oldJobShiftLoad.load_use_id === newRecentJobShiftLoad.load_use_id) {
                    newRecentJobShiftLoads.push(newRecentJobShiftLoad);
                } else {
                    newRecentJobShiftLoads.push(oldJobShiftLoad);
                }
            }
            return {
                ...state,
                [recentJobShiftId]: {
                    ...state[recentJobShiftId],
                    loads: newRecentJobShiftLoads,
                }
            };
        default:
            return state;
    }
};

export default reducer;
