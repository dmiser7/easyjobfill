/*
* File:
*   app-styles.js
* 
* Description:
*   App style constants
*/

import { moderateScale } from 'react-native-size-matters';
import { StyleSheet } from 'react-native';
import { AppColors, AppDimens } from './';

const CONTENT_TEXT_MAIN_FONT_SIZE = moderateScale(17, AppDimens.SCALE_FACTOR);

export const VIEWS = {
    
    Card: {
        
        container: {
            alignItems: 'flex-start',
            padding: moderateScale(16, AppDimens.SCALE_FACTOR),
            borderRadius: moderateScale(10, AppDimens.SCALE_FACTOR),
            backgroundColor: '#e0e0e0',
        },
        
    },
    
    Drawings: {
        
        line: {
            height: 2,
            width: '100%',
            backgroundColor: AppColors.mediumWhite,
        },
        hollowCircle: {
            backgroundColor: 'transparent',
            borderWidth: moderateScale(2, AppDimens.SCALE_FACTOR),
            borderRadius: 100 / 2,
            borderColor: AppColors.white,
        },
        triangle: {
            transform: [{ rotate: '180deg' }],
            backgroundColor: 'transparent',
            borderStyle: 'solid',
            borderLeftWidth: moderateScale(4, AppDimens.SCALE_FACTOR),
            borderRightWidth: moderateScale(4, AppDimens.SCALE_FACTOR),
            borderBottomWidth: moderateScale(8, AppDimens.SCALE_FACTOR),
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
        },
        
    },
    
};

export default {

    Screen: StyleSheet.create({ 
            
        container: {
            flex: 1,
            backgroundColor: AppColors.lightWhite,
        },
        padding: {
            padding: moderateScale(16, AppDimens.SCALE_FACTOR),
        },
        
    }),
    
    Header: StyleSheet.create({
        
        horizontalLayoutContainer: {
            flexDirection: 'row',
            height: moderateScale(42, AppDimens.SCALE_FACTOR),
            justifyContent: 'space-between',
            paddingHorizontal: moderateScale(0, AppDimens.SCALE_FACTOR),
            backgroundColor: AppColors.blue,
        },
        bannerContainer: {
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: moderateScale(0, AppDimens.SCALE_FACTOR),
            paddingBottom: moderateScale(11.5, AppDimens.SCALE_FACTOR),
            paddingHorizontal: moderateScale(10, AppDimens.SCALE_FACTOR),
            backgroundColor: AppColors.blue,
        },
        bannerText: {
            fontSize: moderateScale(13, AppDimens.SCALE_FACTOR),
            color: AppColors.white,
        },
        appLogoImage: {
            width: moderateScale(118, AppDimens.SCALE_FACTOR),
            height: moderateScale(28, AppDimens.SCALE_FACTOR),
            marginTop: moderateScale(5, AppDimens.SCALE_FACTOR),
            marginLeft: moderateScale(3, AppDimens.SCALE_FACTOR),
        },
        leftImage: {
            width: moderateScale(34, AppDimens.SCALE_FACTOR),
            height: moderateScale(25, AppDimens.SCALE_FACTOR),
            marginBottom: moderateScale(1.9, AppDimens.SCALE_FACTOR),
            marginLeft: -moderateScale(3, AppDimens.SCALE_FACTOR),
        },
        rightImage: {
            width: moderateScale(44.8, AppDimens.SCALE_FACTOR),
            height: moderateScale(44.8, AppDimens.SCALE_FACTOR),
            marginBottom: moderateScale(7.2, AppDimens.SCALE_FACTOR),
            marginRight: moderateScale(2.8, AppDimens.SCALE_FACTOR),
        },
        backButtonContainer: {
            padding: moderateScale(18, AppDimens.SCALE_FACTOR),
            justifyContent: 'center',
        },
        backButtonLeftIcon: {
            ...VIEWS.Drawings.triangle,
            transform: [{ rotate: '270deg' }],
            alignSelf: 'center',
            justifyContent: 'center',
            borderBottomColor: AppColors.white,
        },
        backButtonText: {
            alignSelf: 'center',
            marginLeft: moderateScale(6, AppDimens.SCALE_FACTOR),
            fontSize: moderateScale(15, AppDimens.SCALE_FACTOR),
            fontWeight: '700',
            color: AppColors.white,
        },
        centerText: {
            alignSelf: 'center',
            marginBottom: moderateScale(5, AppDimens.SCALE_FACTOR),
            fontSize: moderateScale(20, AppDimens.SCALE_FACTOR),
            fontWeight: '700',
            color: AppColors.white,
        },
        newMessagesCounterContainer: {
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: moderateScale(20, AppDimens.SCALE_FACTOR),
            paddingHorizontal: moderateScale(2, AppDimens.SCALE_FACTOR),
        },
        newMessagesCounterTextContainer: {
            position: 'absolute',
            right: moderateScale(18.4, AppDimens.SCALE_FACTOR),
            bottom: moderateScale(5.96, AppDimens.SCALE_FACTOR),
            justifyContent: 'center',
            alignItems: 'center'
        },
        newMessagesCounterText: {
            alignSelf: 'flex-end',
            marginBottom: moderateScale(2, AppDimens.SCALE_FACTOR),
            fontWeight: 'bold',
            fontSize: moderateScale(18, AppDimens.SCALE_FACTOR),
            color: AppColors.black,
        },
        
    }),
    
    SignUpHeader: StyleSheet.create({
        
        mainContainer: {
            flexDirection: 'row',
            height: moderateScale(38, AppDimens.SCALE_FACTOR),
            justifyContent: 'space-between',
            paddingHorizontal: moderateScale(0, AppDimens.SCALE_FACTOR),
            backgroundColor: AppColors.blue,
        },
        bannerContainer: {
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: moderateScale(0, AppDimens.SCALE_FACTOR),
            paddingBottom: moderateScale(11.5, AppDimens.SCALE_FACTOR),
            paddingHorizontal: moderateScale(10, AppDimens.SCALE_FACTOR),
            backgroundColor: AppColors.blue,
        },
        leftImage: {
            width: moderateScale(44, AppDimens.SCALE_FACTOR),
            height: moderateScale(34, AppDimens.SCALE_FACTOR),
            marginBottom: moderateScale(2, AppDimens.SCALE_FACTOR),
            marginLeft: moderateScale(1, AppDimens.SCALE_FACTOR),
        },
        backButtonContainer: {
            padding: moderateScale(14, AppDimens.SCALE_FACTOR),
            justifyContent: 'center',
        },
        
    }),
    
    Footer: StyleSheet.create({
        
        container: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            paddingHorizontal: moderateScale(0, AppDimens.SCALE_FACTOR),
            height: moderateScale(45, AppDimens.SCALE_FACTOR),
            justifyContent: 'space-between',
            backgroundColor: AppColors.lightMediumWhite,
        },
        buttonContainer: {
            alignItems: 'center',
            justifyContent: 'center',
        },
        buttonSubcontainer: {
            alignItems: 'center',
            justifyContent: 'center',
            // Note that the vertical padding is dependent on the height of the
            // Footer.
            paddingVertical: moderateScale(2, AppDimens.SCALE_FACTOR),
            // Note that the horizontal padding is set dynamically in the referencing
            // views.
        },
        buttonText: {
            fontSize: moderateScale(12.4, AppDimens.SCALE_FACTOR),
            fontWeight: 'bold',
            letterSpacing: moderateScale(.5, AppDimens.SCALE_FACTOR),
            marginTop: moderateScale(2, AppDimens.SCALE_FACTOR),
            // Note that the color is set dynamically in the referencing views.
        },
        borderLine: {
            width: '100%',
            height: moderateScale(2, AppDimens.SCALE_FACTOR),
            backgroundColor: AppColors.mediumDarkWhite,
        },
        
    }),

    Sections: StyleSheet.create({
        
        header: {
        },
        footer: {
        },
        contentHeaderBorderGradient: {
            width: '100%',
            height: 3,
            paddingLeft: 15,
            paddingRight: 15,
        },
        contentSeparatorGradient: {
            height: 14,
            paddingLeft: 15,
            paddingRight: 15,
        },
        
    }),
        
    Section: StyleSheet.create({
        
        firstRowTextMarginTop: {
            marginTop: moderateScale(12, AppDimens.SCALE_FACTOR),
        },
        firstRowBlueText: {
            fontSize: CONTENT_TEXT_MAIN_FONT_SIZE,
            fontWeight: 'bold',
            color: AppColors.blue,
        },
        firstRowGreyText: {
            fontSize: CONTENT_TEXT_MAIN_FONT_SIZE,
            fontWeight: 'bold',
            color: AppColors.gray,
        },
        firstRowGreyTextItalic: {
            fontSize: CONTENT_TEXT_MAIN_FONT_SIZE,
            fontWeight: '200',
            fontStyle: 'italic',
            color: AppColors.gray,
        },
        firstRowGreySmallText: {
            fontSize: CONTENT_TEXT_MAIN_FONT_SIZE - moderateScale(2, AppDimens.SCALE_FACTOR),
            fontWeight: 'bold',
            color: AppColors.gray,
        },
        contentTextMarginTop: {
            marginTop: moderateScale(6, AppDimens.SCALE_FACTOR),
        },
        contentText: {
            fontSize: moderateScale(14, AppDimens.SCALE_FACTOR),
            fontWeight: '500',
            color: AppColors.lightGrey,
        },
        contentTextBold: {
            fontSize: moderateScale(14, AppDimens.SCALE_FACTOR),
            fontWeight: '800',
            color: AppColors.lightGrey,
        },
        contentTextLarge: {
            marginTop: 4,
            fontSize: moderateScale(16, AppDimens.SCALE_FACTOR),
            color: AppColors.lightGrey,
        },
        contentTextLargeBold: {
            marginTop: 4,
            fontSize: moderateScale(16, AppDimens.SCALE_FACTOR),
            fontWeight: '800',
            color: AppColors.lightGrey,
        },
        contentTextLargeItalic: {
            marginTop: 4,
            fontSize: moderateScale(14, AppDimens.SCALE_FACTOR),
            fontWeight: 'bold',
            fontStyle: 'italic',
            color: AppColors.lightGrey,
        },
        timeText: {
            fontSize: moderateScale(14, AppDimens.SCALE_FACTOR),
            fontWeight: '200',
            color: AppColors.gray,
        },
        timeTextItalic: {
            fontSize: moderateScale(14, AppDimens.SCALE_FACTOR),
            fontWeight: '200',
            fontStyle: 'italic',
            color: AppColors.gray,
        },
        timeTextBold: {
            fontSize: moderateScale(14, AppDimens.SCALE_FACTOR),
            fontWeight: 'bold',
            color: AppColors.gray,
        },
        titleText: {
            fontSize: CONTENT_TEXT_MAIN_FONT_SIZE,
            fontWeight: 'bold',
            color: AppColors.gray,
        },
        subtitleText: {
            fontSize: CONTENT_TEXT_MAIN_FONT_SIZE * moderateScale(.9, AppDimens.SCALE_FACTOR),
            fontWeight: 'bold',
            color: AppColors.gray,
        },
        valueHeaderText: {
            fontSize: moderateScale(14, AppDimens.SCALE_FACTOR),
            fontWeight: '700',
            color: AppColors.lightGrey,
        },
        
    }),
    
    General: StyleSheet.create({
        
        flex1: {
            flex: 1,
        },
        horizontalLayout: {
            flexDirection: 'row',
        },
        twoColumnLayout: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
        },
        centerVertical: {
            justifyContent: 'center',
        },
        centerSelfHorizontal: {
            alignSelf: 'center',
        },
        stretchSelf: {
            alignSelf: 'stretch',
        },
        centerHorizontal: {
            alignItems: 'center',
        },
        leftAligned: {
            alignItems: 'flex-start',
        },
        rightAligned: {
            alignItems: 'flex-end',
        },
        spaceBetween: {
            justifyContent: 'space-between',
        },
        rotate180: {
            transform: [{ rotate: '180deg' }],
        },
        
    }),

    Views: {
        
        Card: StyleSheet.create({
                
            container: VIEWS.Card,
                
        }),
        
        Drawings: StyleSheet.create({
                
            line: VIEWS.Drawings.line,
            hollowCircle: VIEWS.Drawings.hollowCircle,
            triangle: VIEWS.Drawings.triangle,
                
        }),
        
    },
    
}
