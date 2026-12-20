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

const buttonWidth = moderateScale(168, AppDimens.SCALE_FACTOR);

export default {
    
    Widgets: {
    
        Button: StyleSheet.create({
        
            container: {
                ...UiGlobalStyles.Button.container,
                width: buttonWidth,
            },
        
        }),
    
        ButtonGrey: StyleSheet.create({
        
            container: {
                ...UiGlobalStyles.ButtonGrey.container,
                width: buttonWidth,
            },
        
        }),
    
        ButtonRed: StyleSheet.create({
        
            container: {
                ...UiGlobalStyles.ButtonRed.container,
                width: buttonWidth,
            },
        
        }),
    
        ButtonTransparent: StyleSheet.create({
        
            container: {
                ...UiGlobalStyles.ButtonTransparent.container,
                width: buttonWidth,
            },
            text: {
                ...UiGlobalStyles.ButtonTransparent.text,
            },
        
        }),
    
        ButtonGreyWide: StyleSheet.create({
        
            container: {
                ...UiGlobalStyles.ButtonGrey.container,
                width: buttonWidth * 1.4,
            },
        
        }),
    
        ButtonRedWide: StyleSheet.create({
        
            container: {
                ...UiGlobalStyles.ButtonRed.container,
                width: buttonWidth * 1.4,
            },
        
        }),
    
        Image: StyleSheet.create({
        
            container: {
                width: moderateScale(200, AppDimens.SCALE_FACTOR),
                height: moderateScale(200, AppDimens.SCALE_FACTOR),
                borderRadius: moderateScale(6, AppDimens.SCALE_FACTOR),
            },
        
        }),
    
        HtmlTextEditor: StyleSheet.create({
        
            container: {
                background: '#000',
            },
        
        }),
    
        HtmlTextToolbar: StyleSheet.create({
        
            container: {
                alignItems: 'flex-start',
                marginTop: moderateScale(8, AppDimens.SCALE_FACTOR),
            },
        
        }),
        
    },
    
}
