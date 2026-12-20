/*
* File:
*   header-sign-up.js
* 
* Description:
*   The header for sign up screens
*/

import * as React from 'react';
import { useEffect, useState } from 'react';
import { Alert, Dimensions, Image, Platform, Text, TouchableOpacity, View } from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import {useSelector} from 'react-redux';
import AssetImages from '../../../assets/images';
import ReducerActions from '../../database/actions/reducer-actions';
import ReduxStore from '../../database/redux-store';
import { RestApiConstants } from '../../rest-api';
import { Logger, StringUtils } from '../../utils';
import AppDimens from '../constants/app-dimens';
import AppStyles from '../constants/app-styles';
import Svgs from '../../../assets/svgs/svgs';
import { Spacer } from './';

const LOG_TAG = 'header-sign-up.js';

/**
* The header
* @param {Object} props Should contain the following:
*                         -The component's props
*                         -title
*                         -setConfigShowSettingsDialog
* 
*/
const SignUpHeader = (props) => {
    
    return (
        <View>
            <View
                style={AppStyles.SignUpHeader.mainContainer}>
                <TouchableOpacity
                    style={[
                        AppStyles.SignUpHeader.backButtonContainer,
                        {
                            marginTop: moderateScale(12, AppDimens.SCALE_FACTOR),
                        }
                    ]}
                    onPress={() => {
                        props.navigation.goBack(null);
                    }}>
                    <Image
                        style={AppStyles.SignUpHeader.leftImage}
                        resizeMode={'stretch'}
                        source={AssetImages.icActionArrowLeftWhite}
                    />
                </TouchableOpacity>
            </View>
        </View>
    )
};

export default SignUpHeader;
