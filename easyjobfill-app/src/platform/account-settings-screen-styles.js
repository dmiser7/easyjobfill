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
    
    Screen: StyleSheet.create({
    
        container: {
            padding: AppDimens.Screen.Container.padding,
        },
    
    }),
    
    Section: StyleSheet.create({
    
        container: {
            padding: AppDimens.Screen.Container.padding,
            backgroundColor: AppColors.darkWhite,
        },
    
    }),
    
    Text: StyleSheet.create({
    
        sectionHeader: {
            fontSize: moderateScale(26, AppDimens.SCALE_FACTOR),
            fontWeight: 'bold',
            color: AppColors.gray,
        },
        main: {
            marginLeft: moderateScale(14, AppDimens.SCALE_FACTOR),
            fontSize: moderateScale(18, AppDimens.SCALE_FACTOR),
            fontWeight: 'bold',
            color: AppColors.gray,
        },
        mainRed: {
            marginLeft: moderateScale(14, AppDimens.SCALE_FACTOR),
            fontSize: moderateScale(18, AppDimens.SCALE_FACTOR),
            fontWeight: 'bold',
            color: AppColors.red,
        },
        label: {
            fontSize: moderateScale(18, AppDimens.SCALE_FACTOR),
        },
        content: {
            fontSize: moderateScale(20, AppDimens.SCALE_FACTOR),
        },
    
    }),
    
    Widgets: {
    
        Button: StyleSheet.create({
        
            container: {
                ...UiGlobalStyles.Button.container,
                width: moderateScale(160, AppDimens.SCALE_FACTOR),
            },
        
        }),
    
    },
        
    
}
