/*
* File:
*     app-dimens.js
* 
* Description:
*     App dimension constants
*/

import { Platform } from 'react-native';
import { moderateScale } from 'react-native-size-matters';

export const SCALE_FACTOR = 0.6;

const CONTENT_TEXT_MAIN_FONT_SIZE = moderateScale(17, SCALE_FACTOR);

export default {

    Screen: {

        Container: {
            
            padding: moderateScale(16, SCALE_FACTOR),
        
        },
        
    },
    
    Header: {
        
        horizontalLayoutContainerHeight: moderateScale(49, SCALE_FACTOR),
        horizontalLayoutContainerPaddingHorizontal: moderateScale(0, SCALE_FACTOR),
        bannerContainerPaddingTop: moderateScale(0, SCALE_FACTOR),
        bannerContainerPaddingBottom: moderateScale(11.5, SCALE_FACTOR),
        bannerContainerPaddingHorizontal: moderateScale(10, SCALE_FACTOR),
        bannerTextFontSize: moderateScale(13, SCALE_FACTOR),
        leftImageWidth: moderateScale(42, SCALE_FACTOR),
        leftImageHeight: moderateScale(23, SCALE_FACTOR),
        leftImageMarginTop: moderateScale(13, SCALE_FACTOR),
        leftImageMarginLeft: 20,
        backButtonContainerPadding: moderateScale(18, SCALE_FACTOR),
        backButtonWidth: moderateScale(21, SCALE_FACTOR),
        backButtonHeight: moderateScale(21, SCALE_FACTOR),
        backButtonTextMarginLeft: moderateScale(6, SCALE_FACTOR),
        backButtonTextFontSize: moderateScale(15, SCALE_FACTOR),
        centerTextFontSize: moderateScale(19, SCALE_FACTOR),
        newMessagesCounterWidthAndHeight: moderateScale(30, SCALE_FACTOR),
        newMessagesCounterContainerPadding: moderateScale(20, SCALE_FACTOR),
        newMessagesCounterTextMarginBottom: moderateScale(2, SCALE_FACTOR),
        
    },
    
    Footer: {
        
        buttonWidthAndHeight: moderateScale(26, SCALE_FACTOR),
        buttonTextFontSize: moderateScale(12.4, SCALE_FACTOR),
        buttonTextLetterSpacing: moderateScale(.5, SCALE_FACTOR),
        buttonTextMarginTop: moderateScale(2, SCALE_FACTOR),
        borderLineHeight: moderateScale(2, SCALE_FACTOR),
        
    },
    
}
