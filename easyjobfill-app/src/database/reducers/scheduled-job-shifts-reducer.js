/*
* File:
*   scheduled-job-shifts-reducer.js
*/

const reducer = (state = {}, action) => {
    switch (action.type) {
        case 'ADD_SCHEDULED_JOB_SHIFTS':
            let jobShiftsJson = {};
            for (let i = 0; i < action.payload.scheduledJobShiftsRequestData.data.length; i++) {
                let jobShift = action.payload.scheduledJobShiftsRequestData.data[i];
                jobShiftsJson = {
                    ...jobShiftsJson,
                    [jobShift.job_shift_id]: jobShift,
                }
            }
            return {
                ...jobShiftsJson,
            };
        case 'ADD_SCHEDULED_JOB_SHIFT':
            let schdldJobShift = action.payload.scheduledJobShiftRequestData.data[0];
            return {
                ...state,
                [schdldJobShift.job_shift_id]: schdldJobShift,
            };
        case 'UPDATE_SCHEDULED_JOB_SHIFT':
            schdldJobShift = action.payload.schdldJobShift;
            return {
                ...state,
                [schdldJobShift.job_shift_id]: schdldJobShift,
            };
        case 'REMOVE_SCHEDULED_JOB_SHIFTS':
            let newState = {
                ...state,
                [action.payload.scheduledJobShiftId]: undefined,
            };
            return newState;
        case 'UPDATE_SCHEDULED_JOB_SHIFT_LOAD':
            let schdldJobShiftId = action.payload.scheduledJobShiftId;
            let newSchdldJobShiftLoad = action.payload.scheduledJobShiftLoad;
            schdldJobShift = state[schdldJobShiftId];
            let newSchdldJobShiftLoads = [];
            for (const oldJobShiftLoad of schdldJobShift.loads) {
                if (oldJobShiftLoad.load_use_id === newSchdldJobShiftLoad.load_use_id) {
                    newSchdldJobShiftLoads.push(newSchdldJobShiftLoad);
                } else {
                    newSchdldJobShiftLoads.push(oldJobShiftLoad);
                }
            }
            return {
                ...state,
                [schdldJobShiftId]: {
                    ...state[schdldJobShiftId],
                    loads: newSchdldJobShiftLoads,
                }
            };
        default:
            return state;
    }
};

export default reducer;
