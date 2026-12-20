/*
* File:
*   *-styles.js
* 
* Description:
*   Log In screen style constants
*/

import { StyleSheet } from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import AppStyles from './constants/app-styles';
import { AppColors, AppDimens } from './constants';
import UiGlobalDimens from './global/dimens';
import UiGlobalStyles from './global/styles';

let logInBoxWidth = moderateScale(320, AppDimens.SCALE_FACTOR);
let logInBoxHeight = logInBoxWidth * 1.448;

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
    
        LogInBox: {
            
            Main: StyleSheet.create({
    
                container: {
                    width: logInBoxWidth,
                    height: logInBoxHeight,
                    paddingTop: moderateScale(16.4, AppDimens.SCALE_FACTOR),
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
                    width: moderateScale(178, AppDimens.SCALE_FACTOR),
                    height: moderateScale(42, AppDimens.SCALE_FACTOR),
                    alignItems: 'center',
                },
                text: {
                    marginTop: moderateScale(22.3, AppDimens.SCALE_FACTOR),
                    fontSize: UiGlobalDimens.Text.labelFontSize,
                    color: AppColors.lightGrey,
                },
                
            }),
            
            FirstInputFieldLabel: StyleSheet.create({
    
                text: {
                    ...UiGlobalStyles.Text.label,
                    marginTop: moderateScale(9, AppDimens.SCALE_FACTOR),
                },
                
            }),
            
            SecondInputFieldLabel: StyleSheet.create({
    
                container: {
                    ...AppStyles.General.twoColumnLayout,
                    marginTop: moderateScale(20, AppDimens.SCALE_FACTOR),
                },
                
            }),
            
            ForgotPasswordLinkText: StyleSheet.create({
    
                container: {
                    paddingLeft: moderateScale(12, AppDimens.SCALE_FACTOR),
                },
                
            }),
            
            PrivacyPolicyAndTermsOfUse: StyleSheet.create({
    
                container: {
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    marginTop: moderateScale(24, AppDimens.SCALE_FACTOR),
                },
                text: {
                    fontSize: moderateScale(12, AppDimens.SCALE_FACTOR),
                    color: AppColors.lightGrey,
                },
                linkText: {
                    fontSize: moderateScale(12, AppDimens.SCALE_FACTOR),
                    fontWeight: '400',
                    color: AppColors.blue,
                },
                
            }),
            
            RememberMeAndLogInButton: StyleSheet.create({
    
                container: {
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: moderateScale(4.4, AppDimens.SCALE_FACTOR),
                    // The log in box adding pushes the bottom down too far, so we need to
                    // bring it up.
                    marginBottom: moderateScale(4, AppDimens.SCALE_FACTOR),
                },
                
            }),
        
        },
    
        SignUp: {
            
            Text: StyleSheet.create({
    
                container: {
                    flexDirection: 'row',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    alignItems: 'center',
                    // For some reason, the Button is adding 15px padding on both the top
                    // and the bottom, pushing it too far from the bottom edge, so we need
                    // to remove it.
                    marginTop: moderateScale(3, AppDimens.SCALE_FACTOR),
                    marginBottom: moderateScale(-4, AppDimens.SCALE_FACTOR),
                },
                
            }),
        
        },
    
        DevelopmentBottom: StyleSheet.create({
                
            container: {
                position: 'absolute',
                bottom: AppDimens.Screen.Container.padding,
                right: AppDimens.Screen.Container.padding,
                zIndex: -1,
            },
            connectToProductionToggleContainer: {
                ...UiGlobalStyles.Switch.contentContainer,
                width: moderateScale(272, AppDimens.SCALE_FACTOR),
                flexDirection: 'row',
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                paddingVertical: moderateScale(4, AppDimens.SCALE_FACTOR),
                paddingLeft: moderateScale(6, AppDimens.SCALE_FACTOR),
                marginBottom: moderateScale(12, AppDimens.SCALE_FACTOR),
                borderRadius: moderateScale(4, AppDimens.SCALE_FACTOR),
            },
            buildNumberContainer: {
                alignSelf: 'flex-end',
                backgroundColor: 'rgba(255, 255, 255, 0.16)',
                paddingVertical: moderateScale(4, AppDimens.SCALE_FACTOR),
                paddingHorizontal: moderateScale(6, AppDimens.SCALE_FACTOR),
                borderRadius: moderateScale(4, AppDimens.SCALE_FACTOR),
            },
            buildNumberText: {
                color: '#ffffff',
                fontSize: moderateScale(11, AppDimens.SCALE_FACTOR),
                fontWeight: '600',
            },

        }),
        
    },
    
    Widgets: {
    
        Button: StyleSheet.create({
        
            container: {
                ...UiGlobalStyles.Button.container,
                width: UiGlobalDimens.Button.width * .82,
                marginTop: moderateScale(26, AppDimens.SCALE_FACTOR),
            },
        
        }),
        
    },
    
}
