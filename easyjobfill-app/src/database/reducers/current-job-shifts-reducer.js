/*
* File:
*   current-job-shifts-reducer.js
*/

const reducer = (state = {}, action) => {
    switch (action.type) {
        case 'ADD_CURRENT_JOB_SHIFTS':
            let jobShiftsJson = {};
            for (let i = 0; i < action.payload.currentJobShiftsRequestData.data.length; i++) {
                let jobShift = action.payload.currentJobShiftsRequestData.data[i];
                jobShiftsJson = {
                    ...jobShiftsJson,
                    [jobShift.job_shift_id]: jobShift,
                }
            }
            return {
                ...jobShiftsJson,
            };
        case 'ADD_CURRENT_JOB_SHIFT':
            let currJobShift = action.payload.currentJobShiftRequestData.data[0];
            return {
                ...state,
                [currJobShift.job_shift_id]: currJobShift,
            };
        case 'UPDATE_CURRENT_JOB_SHIFT':
            currJobShift = action.payload.currentJobShift;
            return {
                ...state,
                [currJobShift.job_shift_id]: currJobShift,
            };
        case 'REMOVE_CURRENT_JOB_SHIFTS':
            let newState = {
                ...state,
                [action.payload.currentJobShiftId]: undefined,
            };
            return newState;
        case 'UPDATE_CURRENT_JOB_SHIFT_LOAD':
            let currJobShiftId = action.payload.currentJobShiftId;
            let newCurrJobShiftLoad = action.payload.currentJobShiftLoad;
            let updtUsingLoadId = action.payload.updateUsingLoadId;
            currJobShift = state[currJobShiftId];
            let newCurrJobShiftLoads = [];
            for (const oldJobShiftLoad of currJobShift.loads) {
                if (
                    ( updtUsingLoadId && oldJobShiftLoad.load_id ===
                            newCurrJobShiftLoad.load_id ) ||
                    ( !updtUsingLoadId && oldJobShiftLoad.load_use_id ===
                            newCurrJobShiftLoad.load_use_id )
                ) {
                    newCurrJobShiftLoads.push(newCurrJobShiftLoad);
                } else {
                    newCurrJobShiftLoads.push(oldJobShiftLoad);
                }
            }
            return {
                ...state,
                [currJobShiftId]: {
                    ...state[currJobShiftId],
                    loads: newCurrJobShiftLoads,
                }
            };
        default:
            return state;
    }
};

export default reducer;
