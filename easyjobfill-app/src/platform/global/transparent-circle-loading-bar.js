/*
* File:
*   transparent-circle-loading-bar.js
* 
* Description:
*   The circle loading bar with a transparent background
*/

import * as React from 'react';
import {Modal, StyleSheet, View} from 'react-native';
import {AppColors} from '../constants';
import CircleLoadingBarInnerView from './circle-loading-bar-inner-view.js';

const TransparentCircleLoadingBar = (props) => {
    const {
        title,
        subTitle,
    } = props;
    
    let backgroundColor = AppColors.transparentBackgroundGrey;
    const styles = StyleSheet.create({
        container: {
            position: 'absolute',
            width: 10000,
            height: 10000,
            zIndex: 1,
            backgroundColor: backgroundColor,
        },
        modalContainer: {
            alignItems: 'center',
            justifyContent: 'center',
        },
    });

    return (
        <View
            style={styles.container}>
            <Modal
                style={styles.modalContainer}
                animationType='none'
                visible={true}
                transparent={true}>
                <CircleLoadingBarInnerView
                    title={title}
                    subTitle={subTitle}
                    backgroundColor={backgroundColor}
                    useLightTheme={true}
                />
            </Modal>
        </View>
    );
};

export default TransparentCircleLoadingBar;
