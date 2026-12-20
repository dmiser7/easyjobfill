/*
* File:
*     *-styles.js
*/

import { StyleSheet } from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import AppStyles from './constants/app-styles';
import { AppColors, AppDimens } from './constants';
import UiGlobalDimens from './global/dimens';
import UiGlobalStyles from './global/styles';

export default {
    
    Screen: StyleSheet.create({
        
        contentContainer: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            padding: AppDimens.Screen.Container.padding,
            backgroundColor: AppColors.blue,
        },
        
    }),
    
    Sections: {
    
        CenterBox: {
            
            Main: StyleSheet.create({
    
                container: {
                    paddingTop: moderateScale(13, AppDimens.SCALE_FACTOR),
                    paddingBottom: moderateScale(18, AppDimens.SCALE_FACTOR),
                    paddingHorizontal: moderateScale(18, AppDimens.SCALE_FACTOR),
                    backgroundColor: AppColors.white,
                },
                
            }),
            
            Header: StyleSheet.create({
    
                container: {
                    flex: 1,
                    alignItems: 'center',
                },
                logo: {
                    width: moderateScale(170, AppDimens.SCALE_FACTOR),
                    height: moderateScale(41, AppDimens.SCALE_FACTOR),
                    alignItems: 'center',
                },
                text: {
                    marginTop: moderateScale(10.2, AppDimens.SCALE_FACTOR),
                    fontSize: UiGlobalDimens.Text.labelFontSize,
                    color: AppColors.lightGrey,
                },
                textSubheader: {
                    marginTop: moderateScale(10.2, AppDimens.SCALE_FACTOR),
                    fontSize: moderateScale(16, AppDimens.SCALE_FACTOR),
                    color: AppColors.lightGrey,
                },
                textLarge: {
                    marginTop: moderateScale(4, AppDimens.SCALE_FACTOR),
                    fontSize: moderateScale(18, AppDimens.SCALE_FACTOR),
                    color: '#000',
                },
                
            }),
            
            FirstInputFieldLabel: StyleSheet.create({
    
                text: {
                    ...UiGlobalStyles.Text.label,
                    marginTop: moderateScale(20, AppDimens.SCALE_FACTOR),
                },
                
            }),
            
            OtherInputFieldLabel: StyleSheet.create({
    
                text: {
                    ...UiGlobalStyles.Text.label,
                    marginTop: moderateScale(20, AppDimens.SCALE_FACTOR),
                },
                
            }),
            
            NextButton: StyleSheet.create({
    
                container: {
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    marginTop: moderateScale(26, AppDimens.SCALE_FACTOR),
                    marginBottom: moderateScale(-10, AppDimens.SCALE_FACTOR),
                },
                
            }),
        
        },
        
    },
    
    Widgets: {
    
        Button: StyleSheet.create({
        
            container: {
                ...UiGlobalStyles.Button.container,
                marginTop: moderateScale(26, AppDimens.SCALE_FACTOR),
            },
        
        }),
        
    },
    
}
