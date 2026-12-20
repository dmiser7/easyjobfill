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

let logInBoxWidth = moderateScale(320, AppDimens.SCALE_FACTOR);
let logInBoxHeight = logInBoxWidth * 0.93;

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
    
        SignUpCenterBox: {
            
            Main: StyleSheet.create({
    
                container: {
                    width: logInBoxWidth,
                    height: logInBoxHeight,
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
                
            }),
            
            CenterContent: StyleSheet.create({
    
                container: {
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: moderateScale(5, AppDimens.SCALE_FACTOR),
                    paddingBottom: moderateScale(15, AppDimens.SCALE_FACTOR),
                },
                text: {
                    fontSize: moderateScale(16, AppDimens.SCALE_FACTOR),
                },
                textLink: {
                    fontSize: moderateScale(16, AppDimens.SCALE_FACTOR),
                    fontWeight: '400',
                    color: AppColors.blue,
                },
                
            }),
            
            NextButton: StyleSheet.create({
    
                container: {
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    marginTop: moderateScale(18, AppDimens.SCALE_FACTOR),
                    marginBottom: moderateScale(-10, AppDimens.SCALE_FACTOR),
                },
                
            }),
        
        },
        
    },
    
    Widgets: {
    
        Button: StyleSheet.create({
        
            container: {
                ...UiGlobalStyles.Button.container,
                width: UiGlobalDimens.Button.width * .82,
                marginTop: moderateScale(26, AppDimens.SCALE_FACTOR),
            },
        
        }),
    
        ButtonDarkBlue: StyleSheet.create({
        
            container: {
                ...UiGlobalStyles.ButtonDarkBlue.container,
                width: UiGlobalDimens.Button.width * .82,
                marginTop: moderateScale(26, AppDimens.SCALE_FACTOR),
            },
        
        }),
        
    },
    
}
