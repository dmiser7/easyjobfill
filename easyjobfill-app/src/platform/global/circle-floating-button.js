/*
* File:
*   circle-floating-button.js
* 
* Description:
*   The circle floating button
*/

import React from 'react';
import {TouchableOpacity} from 'react-native';
import * as Svgs from '../../../assets/svgs/svgs';
import Dimens from './dimens';
import Styles from './styles';

const CircleFloatingButton = (props) => {
    const {
        iconName,
        onPress,
        doesScreenHaveBottomNavigation
    } = props;
    
    if (typeof iconName === 'undefined') {
        throw 'CircleFloatingButton: Prop iconName must be defined.';
    } else if (typeof onPress === 'undefined') {
        throw 'CircleFloatingButton: Prop onPress must be defined.';
    }
    
    let Svg;
    switch (iconName) {
        case 'plus':
            Svg = Svgs.SvgNames['IconBoldPlusSign'];
            break;
        default:
            throw 'CircleFloatingButton: Invalid value for prop iconName: ' + iconName;
    }
    
    return (
        <TouchableOpacity
            style={doesScreenHaveBottomNavigation ? Styles.CircleFloatingButton.containerForScreenWithBottomNavigation : Styles.CircleFloatingButton.container}
            onPress={onPress}>
            <Svg
                width={Dimens.CircleFloatingButton.Icon.widthAndHeight}
                height={Dimens.CircleFloatingButton.Icon.widthAndHeight}
            />
        </TouchableOpacity>
    );
};

export default CircleFloatingButton;
