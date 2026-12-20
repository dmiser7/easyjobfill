/*
* File:
*   button.js
* 
* Description:
*   The button
*/

import React from 'react';
import {Text, TouchableHighlight} from 'react-native';
import Styles from './styles';

const Button = (props) => {
    let titleStyle = Styles.Button.text;
    if (props.titleStyle) {
        titleStyle = props.titleStyle;
    }
    
    return (
        <TouchableHighlight
            style={Styles.Button.container}
            {...props}>
            <Text
                style={titleStyle}>
                {props.title}
            </Text>
        </TouchableHighlight>
    );
};

export default Button;
