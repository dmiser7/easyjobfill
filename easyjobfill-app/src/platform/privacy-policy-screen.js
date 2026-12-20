/**
* File:
*     privacy-policy-screen.js
*/

import * as React from 'react';
import { View } from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import { WebView } from 'react-native-webview';
import PrivacyPolicyHtml from '../../assets/documents/privacy-policy.html';
import { AppDimens } from './constants';
import AppStyles from './constants/app-styles';

const PrivacyPolicyScreen = (props) => {
    return (
        <View
            style={AppStyles.Screen.container}>
            <WebView 
                style={{
                    marginTop: moderateScale(24, AppDimens.SCALE_FACTOR),
                }}
                source={PrivacyPolicyHtml}
            />
        </View>
    );
};

export default PrivacyPolicyScreen;
