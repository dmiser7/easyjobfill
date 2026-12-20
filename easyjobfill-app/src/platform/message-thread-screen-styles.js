/**
* File:
*     *-styles.js
*/

import { StyleSheet } from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import AppStyles from './constants/app-styles';
import { AppColors, AppDimens } from './constants';
import UiGlobalDimens from './global/dimens';
import UiGlobalStyles from './global/styles';

const buttonWidth = moderateScale(100, AppDimens.SCALE_FACTOR);

export default {
    
    Widgets: {
    
        Button: StyleSheet.create({
        
            container: {
                ...UiGlobalStyles.Button.container,
                width: buttonWidth,
                marginTop: moderateScale(22, AppDimens.SCALE_FACTOR),
            },
        
        }),
        
    },
    
}
