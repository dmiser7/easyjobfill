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

const ForgotPasswordPart3Screen = (props) => {
    const [statusIsMakingRequest, setStatusIsMakingRequest] = useState(false);
    const [fieldValueNewPassword, setFieldValueNewPassword] = useState();
    const [fieldValueConfirmPassword, setFieldValueConfirmPassword] = useState();
    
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
                        height: moderateScale(320, AppDimens.SCALE_FACTOR) * 0.98,
                    }}>

                    <View style={Styles.Sections.CenterBox.Header.container}>
                        <Text
                            style={Styles.Sections.CenterBox.Header.textLarge}>
                            Forgot Password
                        </Text>
                    </View>

                    <Text
                        style={Styles.Sections.CenterBox.FirstInputFieldLabel.text}>
                        New password
                    </Text>
                    <InputField
                        onChangeText={(value) => {
                            setFieldValueNewPassword(value);
                            setStatusIsMakingRequest(false);
                        }}
                        returnKeyType={'next'}
                    />
                    <Text
                        style={Styles.Sections.CenterBox.OtherInputFieldLabel.text}>
                        Confirm password
                    </Text>
                    <InputField
                        onChangeText={(value) => {
                            setFieldValueConfirmPassword(value);
                            setStatusIsMakingRequest(false);
                        }}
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
                            title='Update Password'
                            disabled={statusIsMakingRequest}
                            onPress={() => {
                                if (fieldValueNewPassword === undefined || fieldValueNewPassword.trim() === '') {
                                    Alert.alert(null, 'Please enter a new password.',
                                        [ { text: 'OK' } ],
                                        { cancelable: false }
                                    );
                                } else if (!/^([a-zA-Z0-9\!\@\#\$\%\^\&\*\(\)\_\-\;\:]{8,40})$/.test(fieldValueNewPassword.trim())) {
                                    Alert.alert(null, 'New password invalid.',
                                        [ { text: 'OK' } ],
                                        { cancelable: false }
                                    );
                                } else if (fieldValueConfirmPassword === undefined || fieldValueConfirmPassword.trim() === '') {
                                    Alert.alert(null, 'Please confirm your new password.',
                                        [ { text: 'OK' } ],
                                        { cancelable: false }
                                    );
                                } else if (!/^([a-zA-Z0-9\!\@\#\$\%\^\&\*\(\)\_\-\;\:]{8,40})$/.test(fieldValueConfirmPassword.trim())) {
                                    Alert.alert(null, 'Password invalid.',
                                        [ { text: 'OK' } ],
                                        { cancelable: false }
                                    );
                                } else if (fieldValueNewPassword.trim() !== fieldValueConfirmPassword.trim()) {
                                    Alert.alert(null, 'Passwords do not match.',
                                        [ { text: 'OK' } ],
                                        { cancelable: false }
                                    );
                                } else {
                                    let updatedUser = {
                                        'password': fieldValueNewPassword.trim(),
                                    }
                                    setStatusIsMakingRequest(true);
                                    Keyboard.dismiss();
                                    EjfApi.makeUpdateUserUsingVerificationCodeRequestAsync(updatedUser,
                                                                                           props.route.params.accountType,
                                                                                           props.route.params.verificationCode,
                                                                                           props.route.params.emailAddress,
                                                                                           (success, responseBodyJson, userMessage) => {
                                        setStatusIsMakingRequest(false);
                                        if (success) {
                                            if (responseBodyJson.status === 'OK') {
                                                Alert.alert(null, 'Your password has been updated.',
                                                    [ { text: 'OK', onPress: () => {
                                                        props.navigation.navigate('LogIn');
                                                    } } ],
                                                    { cancelable: false }
                                                );
                                            } else {
                                                Alert.alert(null, 'Failed to update your password. Server returned non-OK status.',
                                                    [ { text: 'OK' } ],
                                                    { cancelable: false }
                                                );
                                            }
                                        } else {
                                            Alert.alert(null, 'Failed to update password: ' + userMessage,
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

export default ForgotPasswordPart3Screen;
