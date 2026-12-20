/*
 * File:
 *     forgot-password-part-*-screen.js
 */

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, Image, Keyboard, Linking, Platform, Switch, Text, TouchableOpacity, View } from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import AsyncStorage from '@react-native-async-storage/async-storage';
import PackageJsonFile from '../../package.json';
import AssetImages from '../../assets/images';
import { DevelopmentConstants } from '../constants';
import AsyncStorageKeys from '../database/async-storage-keys';
import ReducerActions from '../database/actions/reducer-actions';
import ReduxStore from '../database/redux-store';
import RestApiConstants from '../rest-api/rest-api-constants';
import * as EjfApi from '../rest-api/easyjobfill-api';
import AppStyles from './constants/app-styles';
import { AppColors, AppDimens } from './constants';
import { Button, CircleLoadingBar } from './global';
import Checkbox from './global/checkbox';
import SignUpHeader from './global/header-sign-up';
import InputField from './global/input-field';
import UiGlobalStyles from './global/styles';
import Styles from './forgot-password-screens-styles';

const ForgotPasswordPart2Screen = (props) => {
    const [statusIsMakingRequest, setStatusIsMakingRequest] = useState(false);
    const [fieldValueVerificationCode, setFieldValueVerificationCode] = useState();
    
    useEffect(() => {
        ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentVisibleScreenName(props.route.name));
    }, []);
  
    return (
        <View
            style={AppStyles.Screen.container}>
            {
                Platform.OS === 'ios' && (
                    <SignUpHeader
                        {...props}
                    />
                )
            }
            <View
                style={[
                    Styles.Screen.contentContainer,
                    {
                        zIndex: -100,
                        marginTop: Platform.OS === 'ios' ? -moderateScale(30, AppDimens.SCALE_FACTOR) : 0,
                    }
                ]}>
                <View
                    style={{
                        ...Styles.Sections.CenterBox.Main.container,
                        width: moderateScale(320, AppDimens.SCALE_FACTOR),
                        height: moderateScale(320, AppDimens.SCALE_FACTOR) * 0.88,
                    }}>

                    <View style={Styles.Sections.CenterBox.Header.container}>
                        <Text
                            style={Styles.Sections.CenterBox.Header.textLarge}>
                            Forgot Password
                        </Text>
                        <Text
                            style={{
                                ...Styles.Sections.CenterBox.Header.textSubheader,
                                marginTop: moderateScale(17, AppDimens.SCALE_FACTOR),
                            }}>
                            Please enter the verification code sent to your email.
                        </Text>
                    </View>


                    <Text
                        style={Styles.Sections.CenterBox.OtherInputFieldLabel.text}>
                        Verification code
                    </Text>
                    <InputField
                        keyboardType='numeric'
                        onChangeText={(val) => {
                            let valueFrmtd = val.replace(/[^0-9]/g, '');
                            setFieldValueVerificationCode(valueFrmtd);
                            setStatusIsMakingRequest(false);
                        }}
                        value={fieldValueVerificationCode}
                        onSubmitEditing={() => {
                            Keyboard.dismiss()
                        }}
                        returnKeyType={'done'}
                    />

                    <View
                        style={Styles.Sections.CenterBox.NextButton.container}>
                        <Button
                            style={{
                                ...Styles.Widgets.Button.container,
                                width: moderateScale(180, AppDimens.SCALE_FACTOR),
                            }}
                            title='Verify Verification Code'
                            disabled={statusIsMakingRequest}
                            onPress={() => {
                                if (fieldValueVerificationCode === undefined || fieldValueVerificationCode === '') {
                                    Alert.alert(null, 'Please enter the verification code.',
                                        [ { text: 'OK' } ],
                                        { cancelable: false }
                                    );
                                } else if (!/^([0-9]{6})$/.test(fieldValueVerificationCode)) {
                                    Alert.alert(null, 'First name invalid.',
                                        [ { text: 'OK' } ],
                                        { cancelable: false }
                                    );
                                } else {
                                    setStatusIsMakingRequest(true);
                                    Keyboard.dismiss();
                                    EjfApi.makeVerifyEmailAddressVerificationCodeRequestAsync(props.route.params.emailAddress,
                                                                                              fieldValueVerificationCode.trim(),
                                                                                              (success, responseBodyJson, userMessage) => {
                                        setStatusIsMakingRequest(false);

                                        if (success) {
                                            if (responseBodyJson.values[0] === 'true') {
                                                props.navigation.navigate('ForgotPasswordPart3', {
                                                    ...props.route.params,
                                                    'verificationCode': fieldValueVerificationCode,
                                                });
                                            } else {
                                                Alert.alert(null, 'The verification code is invalid.',
                                                    [ { text: 'OK' } ],
                                                    { cancelable: false }
                                                );
                                            }
                                        } else {
                                            Alert.alert(null, 'Failed to verify verification code: ' + userMessage,
                                                [ { text: 'OK' } ],
                                                { cancelable: false }
                                            );
                                        }
                                    });
                                }
                            }}
                        />
                    </View>
                </View>
            </View>
        </View>
    );
};

export default ForgotPasswordPart2Screen;
