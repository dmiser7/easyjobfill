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
import { Button, CircleLoadingBar, RadioButton } from './global';
import Checkbox from './global/checkbox';
import SignUpHeader from './global/header-sign-up';
import InputField from './global/input-field';
import UiGlobalStyles from './global/styles';
import Styles from './forgot-password-screens-styles';

const ForgotPasswordPart1Screen = (props) => {
    const ACCOUNT_TYPE_RADIO_GROUP_OPTIONS = [
        { id: 1, value: 'Employer', systemValue: 'employee' },
        { id: 2, value: 'Recruiter', systemValue: 'recruiter' },
        { id: 2, value: 'Search Firm', systemValue: 'searchFirm' },
    ];
    const [statusIsMakingRequest, setStatusIsMakingRequest] = useState(false);
    const [fieldValueSelectedRadioButtonAccountType, setFieldValueSelectedRadioButtonAccountType] = useState(ACCOUNT_TYPE_RADIO_GROUP_OPTIONS[0].systemValue);
    const [fieldValueUserNameOrEmailAddress, setFieldValueUserNameOrEmailAddress] = useState();
    
    useEffect(() => {
        ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentVisibleScreenName(props.route.name));

        const focusListener = props.navigation.addListener('focus', () => {
            setFieldValueSelectedRadioButtonAccountType(ACCOUNT_TYPE_RADIO_GROUP_OPTIONS[0].systemValue);
        });

        return () => {
            if (typeof focusListener !== 'undefined' && typeof focusListener.remove !== 'undefined') {
                focusListener.remove();
            }
            ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentVisibleScreenName(undefined));
        }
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
                    </View>

                    <View
                        style={AppStyles.General.centerHorizontal}>
                        <RadioButton
                            data={ACCOUNT_TYPE_RADIO_GROUP_OPTIONS}
                            onSelect={(value) => {
                                let requestValue;
                                if (value === 'Recruiter') {
                                    requestValue = 'recruiter';
                                } else if (value === 'Employer') {
                                    requestValue = 'employer';
                                } else if (value === 'Search Firm') {
                                    requestValue = 'search_firm';
                                }
                                setFieldValueSelectedRadioButtonAccountType(requestValue);
                                setStatusIsMakingRequest(false);
                            }}
                        />
                    </View>
                    <Text
                        style={Styles.Sections.CenterBox.FirstInputFieldLabel.text}>
                        Username or email address
                    </Text>
                    <InputField
                        onChangeText={(val) => {
                            setFieldValueUserNameOrEmailAddress(val);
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
                            title='Send Verification Code'
                            disabled={statusIsMakingRequest}
                            onPress={() => {
                                if (fieldValueUserNameOrEmailAddress === undefined || fieldValueUserNameOrEmailAddress.trim() === '') {
                                    Alert.alert(null, 'Please enter a user name or an email address.',
                                        [ { text: 'OK' } ],
                                        { cancelable: false }
                                    );
                                } else if (!/^(.{3,100})$/.test(fieldValueUserNameOrEmailAddress)) {
                                    Alert.alert(null, 'First name invalid.',
                                        [ { text: 'OK' } ],
                                        { cancelable: false }
                                    );
                                } else {
                                    setStatusIsMakingRequest(true);
                                    Keyboard.dismiss();
                                    EjfApi.makeRequestEmailAddressVerificationCodeRequestAsync(fieldValueUserNameOrEmailAddress.trim(),
                                                                                               fieldValueSelectedRadioButtonAccountType,
                                                                                               (success, responseBodyJson, userMessage) => {
                                        setStatusIsMakingRequest(false);

                                        // Note: Success will be false if the backend returns an "error" JSON.
                                        if (success) {
                                            props.navigation.navigate('ForgotPasswordPart2', {
                                                'accountType': fieldValueSelectedRadioButtonAccountType,  
                                                'emailAddress': responseBodyJson.emailAddress,
                                            });
                                        } else {
                                            Alert.alert(null, 'Failed to send verification code: ' + userMessage,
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

export default ForgotPasswordPart1Screen;
