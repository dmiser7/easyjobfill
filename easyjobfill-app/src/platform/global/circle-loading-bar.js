/*
* File:
*   circle-loading-bar.js
* 
* Description:
*   The circle loading bar
*/

import * as React from 'react';
import {StyleSheet, View} from 'react-native';
import {AppColors} from '../constants';
import CircleLoadingBarInnerView from './circle-loading-bar-inner-view.js';

const CircleLoadingBar = (props) => {
    const {
        title,
        subTitle,
    } = props;
    
    let backgroundColor = AppColors.lightWhite;
    const styles = StyleSheet.create({
        container: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: backgroundColor,
        },
    });
    
    return (
        <View
            style={styles.container}>
            <CircleLoadingBarInnerView
                title={title}
                subTitle={subTitle}
                backgroundColor={backgroundColor}
                useLightTheme={false}
            />
        </View>
    );
};

export default CircleLoadingBar;
