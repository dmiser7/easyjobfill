/*
* File:
*     EjfRouteRequestDataReducer.js
*/

import {
    RestApiConstants,
} from '../../rest-api';
import * as ReducerUtils from './reducer-utils';

/**
* Get the default state.
*/
function getDefaultState() {
    let intlState = {};
    for (var key of Object.keys(RestApiConstants.RequestUris)) {
        let keyNameCamelCase = ReducerUtils.convertRouteToCamelCasedName(key);
        intlState[RestApiConstants.RequestUris[keyNameCamelCase]] = {};
    }
    return intlState;
}

/**
* The reducer function
* @param {Object} state     The state passed by Redux; Note: We give it an
*                           initial value so we don't have to check for
*                           certain keys throughout the app.
* @param {Object} action    The action passed by Redux
*/
const reducer = (state = getDefaultState(), action) => {
    switch (action.type) {
        case 'SET_DATA':
            if (Object.values(RestApiConstants.RequestUris).includes(action.request)) {
                let requestNameCamelCase = ReducerUtils.convertRouteToCamelCasedName(
                        action.request);
                return {
                    ...state,
                    [requestNameCamelCase]: {
                        ...action.data,
                    },
                };
            } else {
                return state;
            }
        case 'CLEAR_DATA':
            if (Object.values(RestApiConstants.RequestUris).includes(action.request)) {
                let requestNameCamelCase = ReducerUtils.convertRouteToCamelCasedName(
                        action.request);
                return {
                    ...state,
                    [requestNameCamelCase]: { },
                };
            } else {
                return state;
            }
        default:
            return state;
    }
};

export default reducer;
