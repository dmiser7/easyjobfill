/*
* File:
*   ui-utils.js
* 
* Description:
*   UI utilities
*/

import {moderateScale} from 'react-native-size-matters';
import {AppDimens} from '../constants';
import {ScreenUtils} from './';

/**
* Get the paddingHorizontal value for a navigation bar button.
* @param {String} buttonText The text of the navigation bar button
*/
export function getNavigationBarButtonPaddingHorizontal(buttonText) {
    let paddingHorizontal = 0;
    if (buttonText.length <= 4) {
        paddingHorizontal = moderateScale(11, AppDimens.SCALE_FACTOR);
    } else if (buttonText.length <= 5) {
        paddingHorizontal = moderateScale(7, AppDimens.SCALE_FACTOR);
    }
    // if (ScreenUtils.IS_REGULAR_SCREEN) {
    //   if (ScreenUtils.IS_LARGE_SCREEN) {
    //     if (buttonText.length <= 6) {
    //       paddingHorizontal = 22;
    //     } else if (buttonText.length <= 7) {
    //       paddingHorizontal = 16;
    //     } else if (buttonText.length <= 8) {
    //       paddingHorizontal = 12;
    //     } else if (buttonText.length <= 9) {
    //       paddingHorizontal = 12;
    //     } else {
    //       paddingHorizontal = 10;
    //     }
    //   } else {
    //     if (buttonText.length <= 4) {
    //       paddingHorizontal = 11;
    //     } else if (buttonText.length <= 5) {
    //       paddingHorizontal = 7;
    //     }
    //   }
    // } else {
    //   if (buttonText.length <= 4) {
    //     paddingHorizontal = 7;
    //   } else if (buttonText.length <= 5) {
    //     paddingHorizontal = 3;
    //   }
    // }
    
    if (ScreenUtils.IS_REGULAR_SCREEN) {
        if (ScreenUtils.IS_LARGE_SCREEN) {
            if (ScreenUtils.IS_LARGE_2_SCREEN) {
                paddingHorizontal += 36;
            } else {
                paddingHorizontal += 4;
            }
        } else {
            paddingHorizontal += 0;
        }
    } else {
    }
    return paddingHorizontal;
};

export default {
    getNavigationBarButtonPaddingHorizontal, 
};
