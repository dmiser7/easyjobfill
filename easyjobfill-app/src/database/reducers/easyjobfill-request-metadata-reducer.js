/*
* File:
*   easyjobfill-request-metadata-reducer.js
*/

import * as ReducerUtils from './reducer-utils';

/**
* Get the default state.
*/
// function getDefaultState() {
//   let intlState = {};
//   for (var key of Object.keys(RestApiConstants.RequestUris)) {
//     let keyNameCamelCase = ReducerUtils.convertRouteToCamelCasedName(key);
//     let node = RestApiConstants.RequestUris[keyNameCamelCase];
//     if (typeof node !== 'function') {
//       intlState[node] = { };
//     }
//   }
//   return intlState;
// }

/**
* The reducer function
* @param {Object} state     The state passed by Redux; Note: We give it an
*                           initial value so we don't have to check for
*                           certain keys throughout the app.
* @param {Object} action    The action passed by Redux
*/
const reducer = (state = {}, action) => {
    switch (action.type) {
        case 'SET_MADE_AT':
            let requestNameCamelCase = ReducerUtils.convertRouteToCamelCasedName(action.request);
            return {
                ...state,
                [requestNameCamelCase]: {
                    ...state[requestNameCamelCase],
                    madeAt: action.madeAt,
                    wasSuccessful: action.wasSuccessful,
                }
            };
        case 'SET_IS_CURRENTLY_BEING_MADE':
            requestNameCamelCase = ReducerUtils.convertRouteToCamelCasedName(action.request);
            return {
                ...state,
                [requestNameCamelCase]: {
                    ...state[requestNameCamelCase],
                    isCurrentlyBeingMade: action.isCurrentlyBeingMade,
                }
            };
        case 'CLEAR_MADE_AT':
            requestNameCamelCase = ReducerUtils.convertRouteToCamelCasedName(action.request);
            return {
                ...state,
                [requestNameCamelCase]: {
                    ...state[requestNameCamelCase],
                    madeAt: null,
                    wasSuccessful: null,
                }
            };
        case 'CLEAR_MADE_AT_FOR_REQUESTS_URIS_CONTAINING':
            const globalRegex = new RegExp(action.regexString, 'g');
            let stateKeys = Object.keys(state);
            let newState = { ...state };
            for (const stateKey of stateKeys) {
                if (globalRegex.test(stateKey)) {
                    newState = {
                        ...newState,
                        [stateKey]: {
                            ...state[stateKey],
                            madeAt: null,
                            wasSuccessful: null,
                        }
                    };
                }
            }
            return newState;
        default:
            return state;
    }
};

export default reducer;
