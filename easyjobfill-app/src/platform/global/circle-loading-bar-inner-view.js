/*
* File:
*   circle-loading-bar-inner-view.js
* 
* Description:
*   The inner view the all the circle loading bars
*/

import * as React from 'react';
import {ActivityIndicator, Image, StyleSheet, Text, View} from 'react-native';
import GifAssets from '../../../assets/gifs';
import {AppColors} from '../constants';
import {ScreenUtils} from '../utils';
import Styles from './styles';

const USE_APP_SPECIFIC_CIRCLE_LOADING_BAR = false;

const CircleLoadingBarInnerView = (props) => {
    let forgndColor = AppColors.gray;
    let imageSrc = GifAssets.ejfLoadingAnimationGrey;
    if (props.useLightTheme) {
        forgndColor = AppColors.mediumWhite;
        imageSrc = GifAssets.ejfLoadingAnimationWhite;
    }
    const styles = StyleSheet.create({
        titleText: {
            ...Styles.CircleLoadingBar.text,
            color: forgndColor,
        },
        subTitleText: {
            ...Styles.CircleLoadingBar.subtitleText,
            color: forgndColor,
        },
    });
    
    return (
        <View
            style={Styles.CircleLoadingBar.container}>
            {
                USE_APP_SPECIFIC_CIRCLE_LOADING_BAR && (
                    <Image
                        style={Styles.CircleLoadingBar.innerCircle}
                        source={imageSrc}
                    />
                ) || (
                    <ActivityIndicator
                        size={(ScreenUtils.IS_REGULAR_SCREEN) ? 'large' : 'small'}
                        color={forgndColor}
                    />
                )
            }
            <Text
                style={styles.titleText}>
                {props.title}
            </Text>
            {
                typeof props.subTitle !== undefined && (
                    <Text
                        style={styles.subTitleText}>
                        {props.subTitle}
                    </Text>
                )
            }
        </View>
    );
};

export default CircleLoadingBarInnerView;
