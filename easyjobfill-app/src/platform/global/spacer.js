/*
* File:
*   spacer.js
* 
* Description:
*   The spacer
*/

import * as React from 'react';
import {
    View,
} from 'react-native';

const Spacer = (props) => {
    return (
        <View
            style={{
                width: props.width ? props.width : null,
                height: props.height ? props.height : null,
            }}>
        </View>
    );
};


export default Spacer;
