/*
 * File:
 *     sign-up-username-screen.js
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
import Styles from './sign-up-username-screen-styles';

const SignUpPart1Screen = (props) => {
    const [showCircleLoadingBar, setShowCircleLoadingBar] = useState(false);
    const [fieldValueUserName, setFieldValueUserName] = useState();
    const [fieldValueUserPassword , setFieldValueUserPassword] = useState();
  
    // props.route.params:
    // "accountType": "Employer",
    // "firstName": "David",
    // "lastName": "Miller",
    // "emailAddress": "dmiller75@domain.com",
    // "phoneNumber": "7953421167",
    // "fieldValueCompanyName": "Yyyyy",
    // "fieldValueSelectedNumberOfEmployeesRange": {
    //     "key": "0-10",
    //     "label": "0 - 10"
    // }

    async function componentMakeAddAndLogInUserRequest(screenRouteParams, fieldValueUserName, fieldValueUserPassword) {
        let expoPushNotificationsToken = ReduxStore.getState().appState.other.expoPushNotificationsToken;
        let requestObject = {
            'user': {
                'name': fieldValueUserName, 'emailAddress': screenRouteParams.emailAddress,
                'password': fieldValueUserPassword, 'firstName': screenRouteParams.firstName, 'lastName': screenRouteParams.lastName,
                'countryCode': 1, 'phoneNumber': screenRouteParams.phoneNumber
            },
            'other': {
                'expoPushNotificationsToken': expoPushNotificationsToken,
            },
        }
        if (screenRouteParams.accountType === 'employee' || screenRouteParams.accountType === 'searchFirm') {
            requestObject.company = {
                'name': screenRouteParams.companyName,
                'numberOfEmployeesRange': screenRouteParams.numberOfEmployeesRange.key,
            }
        }
        let accountTypeFormatted = screenRouteParams.accountType.toLowerCase();
        if (screenRouteParams.accountType == 'searchFirm') {
            accountTypeFormatted = 'search_firm';
        }
        EjfApi.makeAddAndLogInUserRequestAsync(accountTypeFormatted, requestObject,
                                               (success, responseBodyJson, userMessage) => {
            setShowCircleLoadingBar(false);
            if (success && typeof responseBodyJson !== 'undefined') {
                props.navigation.navigate('Home');
            } else {
                Alert.alert('Sign up failed', userMessage, [ { text: 'OK' } ], { cancelable: false });
             }
        });
    }
    
    useEffect(() => {
        ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentVisibleScreenName(props.route.name));

        return () => {
            ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentVisibleScreenName(undefined));
        }
    }, []);
  
    return (
        <View
            style={AppStyles.Screen.container}>
            {
                (true || Platform.OS === 'ios') && (
                    <SignUpHeader
                        {...props}
                    />
                )
            }
            {
                showCircleLoadingBar && (
                    <CircleLoadingBar
                        title='Signing up...'
                    />
            ) || (
                <View
                    style={[
                        Styles.Screen.contentContainer,
                        {
                            zIndex: -100,
                            marginTop: (true || Platform.OS === 'ios') ? -moderateScale(30, AppDimens.SCALE_FACTOR) : 0,
                        }
                    ]}>
                    <View
                        style={Styles.Sections.SignUpCenterBox.Main.container}>

                        <View style={Styles.Sections.SignUpCenterBox.Header.container}>
                            <Image
                                style={Styles.Sections.SignUpCenterBox.Header.logo}
                                source={AssetImages.easyjobfillTextAndSloganBlack}
                            />
                            <Text
                                style={Styles.Sections.SignUpCenterBox.Header.text}>
                                Please select a username and password
                            </Text>
                        </View>

                        <Text
                            style={Styles.Sections.SignUpCenterBox.FirstInputFieldLabel.text}>
                            Username
                        </Text>
                        <InputField
                            autoCapitalize='none'
                            onChangeText={(val) => {
                                setFieldValueUserName(val);
                            }}
                            returnKeyType={'next'}
                        />
                        <Text
                            style={Styles.Sections.SignUpCenterBox.OtherInputFieldLabel.text}>
                            Password
                        </Text>
                        <InputField
                            secureTextEntry={true}
                            onChangeText={(val) => {
                                setFieldValueUserPassword(val);
                            }}
                            onSubmitEditing={() => {
                                Keyboard.dismiss()
                            }}
                            returnKeyType={'done'}
                        />

                        <View
                            style={Styles.Sections.SignUpCenterBox.NextButton.container}>
                            <Button
                                style={Styles.Widgets.Button.container}
                                title='Next'
                                onPress={() => {
                                    if (fieldValueUserName === undefined || fieldValueUserName === '' ||
                                            fieldValueUserPassword === undefined || fieldValueUserPassword === '') {
                                        Alert.alert(null, 'Please fill out all fields.',
                                              [ { text: 'OK' } ],
                                              { cancelable: false }
                                        );
                                    } else if (!/^([a-zA-Z0-9]{4,30})$/.test(fieldValueUserName)) {
                                        Alert.alert(null, 'Username invalid.',
                                              [ { text: 'OK' } ],
                                              { cancelable: false }
                                        );
                                    } else if (!/^([a-zA-Z0-9\!\@\#\$\%\^\&\*\(\)\_\-\;\:]{8,40})$/.test(fieldValueUserPassword)) {
                                        Alert.alert(null, 'Password invalid.',
                                              [ { text: 'OK' } ],
                                              { cancelable: false }
                                        );
                                    } else {
                                        Keyboard.dismiss();
                                        setShowCircleLoadingBar(true);
                                        componentMakeAddAndLogInUserRequest(props.route.params, fieldValueUserName, fieldValueUserPassword);
                                    }
                                }}
                            />
                        </View>
                    </View>
                </View>
            )}
        </View>
    );
};

export default SignUpPart1Screen;
