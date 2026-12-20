/*
* File:
*     footer.js
* 
* Description:
*     The footer
*/

import * as React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import * as AssetImagesIndex from '../../../assets/images/index';
import AssetImages from '../../../assets/images';
import { Logger } from '../../utils';
import { AppDimens } from '../constants';
import AppStyles from '../constants/app-styles';
import * as Svgs from '../../../assets/svgs/svgs';
import * as UIUtils from '../utils/ui-utils';
import { Spacer } from './';

const LOG_TAG = 'footer.js';

/**
* The footer
* @param {Object} props Should contain the following:
*                         -The component's props
*                         -title
*                         -setShowSettingsDialog
* 
*/
const Footer = (props) => {
    if (!props.data) {
        Logger.error(LOG_TAG, 'Props must contain key "data".');
    }
    
    let spacerWidth = moderateScale(100, AppDimens.SCALE_FACTOR);
    // if (ScreenUtils.IS_REGULAR_SCREEN) {
    //   if (ScreenUtils.IS_LARGE_SCREEN) {
    //     if (ScreenUtils.IS_LARGE_2_SCREEN) {
    //       spacerWidth = 200;
    //     } else {
    //       spacerWidth = 180;
    //     }
    //   } else {
    //     spacerWidth = 128;
    //   }
    // } else {
    //   if (ScreenUtils.IS_SMALL_2_SCREEN) {
    //     if (ScreenUtils.IS_SMALL_SCREEN) {
    //       spacerWidth = 100;
    //     } else {
    //       spacerWidth = 80;
    //     }
    //   } else {
    //     spacerWidth = 80;
    //   }
    // }

    const imageStyle = {
        flex: 1,
        alignSelf: 'center',
        width: AppDimens.Footer.buttonWidthAndHeight,
        height: AppDimens.Footer.buttonWidthAndHeight
    }
    
    return (
        <View>
            <View
                style={AppStyles.Footer.container}>
                <Spacer
                    width={4}
                />
                {
                    props.data.map((item) => {
                        const ActiveSvg = Svgs.SvgNames[item.activeAssetImageName];
                        const InactiveSvg = Svgs.SvgNames[item.inactiveAssetImageName];
                        
                        const styles = StyleSheet.create({
                            subcontainer: {
                                ...AppStyles.Footer.buttonSubcontainer,
                                paddingHorizontal: UIUtils.getNavigationBarButtonPaddingHorizontal(item.label),
                            },
                        });
                        
                        return (
                            <View
                                key={item.key}
                                style={AppStyles.Footer.buttonContainer}>
                                <View>
                                    <TouchableOpacity
                                        style={styles.subcontainer}
                                        onPress={item.onPress}>
                                        {
                                            true && (
                                                <>
                                                {
                                                    item.isActive && (
                                                        <Image
                                                            style={imageStyle}
                                                            source={AssetImagesIndex.AssetImagesByName[item.activeAssetImageName]}
                                                        />
                                                    ) || (
                                                        <Image
                                                            style={imageStyle}
                                                            source={AssetImagesIndex.AssetImagesByName[item.inactiveAssetImageName]}
                                                        />
                                                    )
                                                }
                                                </>
                                            )
                                        }
                                        <Text
                                            style={{
                                                ...AppStyles.Footer.buttonText,
                                                color: (item.isActive) ? item.activeTextColor : item.inactiveTextColor,
                                            }}>
                                            {item.label}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                                <Spacer
                                    width={spacerWidth}
                                />
                            </View>
                        );
                    })
                }
                <Spacer
                    width={4}
                />
            </View>
        </View>
    );
};

export default Footer;
