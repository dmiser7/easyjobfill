/*
* File:
*     log-in-screen.js
*/

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, Image, Keyboard, KeyboardAvoidingView, Linking, StyleSheet, Switch, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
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
import InputField from './global/input-field';
import UiGlobalStyles from './global/styles';
import Styles from './log-in-screen-styles';

const LogInScreen = (props) => {
    const ACCOUNT_TYPE_RADIO_GROUP_OPTIONS = [
        { id: 1, value: 'Employer', systemValue: 'employee' },
        { id: 2, value: 'Recruiter', systemValue: 'recruiter' },
        { id: 3, value: 'Search Firm', systemValue: 'searchFirms' },
    ];
    const [fieldValueSelectedRadioButtonAccountType, setFieldValueSelectedRadioButtonAccountType] = useState(ACCOUNT_TYPE_RADIO_GROUP_OPTIONS[0].systemValue);
    const [userEmailAddress, setUserEmailAddress] = useState();
    const [userPassword, setUserPassword] = useState();
    const userPasswordInputField = useRef(null);
    const [showCircleLoadingBar, setShowCircleLoadingBar] = useState(false);
    const [isKeyboardShown, setIsKeyboardShown] = useState(false);
    const [isRememberMeCheckboxChecked, setIsRememberMeCheckboxChecked] = useState(false);
    const [needToClearPassword, setNeedToClearPassword] = useState(false);

    function focusPasswordInputField() {
        if (userPasswordInputField && userPasswordInputField.current) {
            userPasswordInputField.current.focus();
        }
    };
    
    function clearPasswordInputField() {
        if (userPasswordInputField && userPasswordInputField.current) {
            userPasswordInputField.current.clear();
        }
    };
    
    if (needToClearPassword) {
        clearPasswordInputField();
    }
    
    useEffect(() => {
        ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentVisibleScreenName(props.route.name));
        
        if (typeof props.route.params !== 'undefined' && props.route.params.wasLoggedOutDueToExpiredToken) {
            Alert.alert(null, 'Your session has expired.',
                    [ { text: 'OK' } ],
                    { cancelable: false });
        }
        
        (async () => {
            const value = await AsyncStorage.getItem(AsyncStorageKeys.Cache.userEmailAddress);
            if (value !== null) {
                setUserEmailAddress(true);
            }
            const value2 = await AsyncStorage.getItem(AsyncStorageKeys.Cache.enableRememberMe);
            if (value2 !== null) {
                setIsRememberMeCheckboxChecked(JSON.parse(value2));
            }
        })();
        
        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress', () => {
                BackHandler.exitApp();
                return true;
            }
        );
        const focusListener = props.navigation.addListener('focus', () => {
            setFieldValueSelectedRadioButtonAccountType(ACCOUNT_TYPE_RADIO_GROUP_OPTIONS[0].systemValue);
        });
        let keyboardDidShowListn = Keyboard.addListener('keyboardDidShow', () => { setIsKeyboardShown(true); });
        let keyboardDidHideListn = Keyboard.addListener('keyboardDidHide', () => { setIsKeyboardShown(false); });

        return () => {
            backHandler.remove();
            if (typeof focusListener !== 'undefined' && typeof focusListener.remove !== 'undefined') {
                focusListener.remove();
            }
            keyboardDidShowListn.remove();
            keyboardDidHideListn.remove();
            ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentVisibleScreenName(undefined));
        }
    }, []);
  
    async function componentMakeLogInRequest(userEmailAddress, userPassword, userAccountType) {
        let userNameFrmtd = userEmailAddress.trim();
        let userPasswordFrmtd = userPassword.trim();
        let expoPushNotificationsToken = ReduxStore.getState().appState.other.expoPushNotificationsToken;
        EjfApi.makeLogInRequestAsync(userNameFrmtd, userPasswordFrmtd, userAccountType, expoPushNotificationsToken,
                (success, responseBodyJson, userMessage) => {
            setShowCircleLoadingBar(false);
            if (success && typeof responseBodyJson !== 'undefined') {
                if (isRememberMeCheckboxChecked) {
                    AsyncStorage.setItem(AsyncStorageKeys.Cache.userEmailAddress, userNameFrmtd);
                } else {
                    AsyncStorage.removeItem(AsyncStorageKeys.Cache.userEmailAddress);
                    AsyncStorage.removeItem(AsyncStorageKeys.Cache.enableRememberMe);
                    // Do not set the user email address to undefined outside this else
                    // block as it is initialized from the database.
                    setUserEmailAddress(undefined);
                }
                setUserPassword(undefined);
          
                props.navigation.navigate('Home');
            } else {
                clearPasswordInputField();
                Alert.alert('Log in failed', userMessage, [ { text: 'OK' } ],
                       { cancelable: false }
                );
             }
        });
    }

    let buildVersionText = 'v' + PackageJsonFile.version;

    return (
        <View
            style={AppStyles.Screen.container}>
            {
                showCircleLoadingBar && (
                    <CircleLoadingBar
                        title='Logging in...'
                    />
                ) || (
                    <KeyboardAvoidingView
                        behavior={'height'}
                        style={Styles.Screen.contentContainer}>
                        <TouchableWithoutFeedback
                            onPress={Keyboard.dismiss}>
                            <View>
                                <View
                                    style={Styles.Sections.LogInBox.Main.container}>
                                    <View style={Styles.Sections.LogInBox.Header.container}>
                                        <Image
                                            style={Styles.Sections.LogInBox.Header.logo}
                                            source={AssetImages.easyjobfillTextAndSloganBlack}
                                        />
                                        <Text
                                            style={Styles.Sections.LogInBox.Header.text}>
                                            Log in to your easyJOBFILL account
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
                                                    requestValue = 'employee';
                                                } else if (value === 'Search Firm') {
                                                    requestValue = 'search_firm';
                                                }
                                                setFieldValueSelectedRadioButtonAccountType(requestValue);   
                                            }}
                                        />
                                    </View>
                                    <Text
                                        style={Styles.Sections.LogInBox.FirstInputFieldLabel.text}>
                                        Username
                                    </Text>
                                    <InputField
                                        placeholder='Username'
                                        autoCapitalize='none'
                                        initialText={userEmailAddress}
                                        onChangeText={(val) => {
                                            setUserEmailAddress(val);
                                        }}
                                        onSubmitEditing={() => {
                                            focusPasswordInputField();
                                        }}
                                        returnKeyType={'next'}
                                    />
                                    <View
                                        style={Styles.Sections.LogInBox.SecondInputFieldLabel.container}>
                                        <Text
                                            style={UiGlobalStyles.Text.label}>
                                            Password
                                        </Text>
                                        <TouchableOpacity
                                            style={Styles.Sections.LogInBox.ForgotPasswordLinkText.container}
                                            onPress={() => {
                                                props.navigation.navigate('ForgotPasswordPart1');
                                            }}>
                                            <Text
                                                style={UiGlobalStyles.Text.link}>
                                                Forgot password?
                                            </Text>
                                        </TouchableOpacity>
                                    </View>
                                    <InputField
                                        placeholder='Password'
                                        autoCapitalize='none'
                                        secureTextEntry={true}
                                        passedRef={userPasswordInputField}
                                        onChangeText={(val) => {
                                            setUserPassword(val)
                                        }}
                                        onSubmitEditing={() => {
                                            Keyboard.dismiss()
                                        }}
                                        returnKeyType={'done'}
                                    />
                                    {/*
                                        Privacy Policy text
                                    */}
                                    <Text
                                        style={Styles.Sections.LogInBox.PrivacyPolicyAndTermsOfUse.container}>
                                        <Text
                                            style={Styles.Sections.LogInBox.PrivacyPolicyAndTermsOfUse.text}>
                                            By logging in, I agree to easyJOBFILL’s
                                        </Text>
                                        <Text
                                            style={Styles.Sections.LogInBox.PrivacyPolicyAndTermsOfUse.linkText}
                                            onPress={() => {
                                                props.navigation.navigate('PrivacyPolicy');
                                            }}>
                                            {' '}Privacy Policy
                                        </Text>
                                        <Text
                                            style={Styles.Sections.LogInBox.PrivacyPolicyAndTermsOfUse.text}>
                                            .
                                        </Text>
                                    </Text>
                                    {/*
                                        Remember me checkbox and Log In button
                                    */}
                                    <View
                                        style={Styles.Sections.LogInBox.RememberMeAndLogInButton.container}>
                                        <Checkbox
                                            style={Styles.Sections.LogInBox.RememberMeAndLogInButton.text}
                                            onPress={() => {
                                                AsyncStorage.setItem(AsyncStorageKeys.Cache.enableRememberMe,
                                                        JSON.stringify(!isRememberMeCheckboxChecked));
                                                setIsRememberMeCheckboxChecked(!isRememberMeCheckboxChecked);
                                            }}
                                            toggleCheckbox={isRememberMeCheckboxChecked}
                                            label={'Remember me'}
                                        />
                                        <Button
                                            style={Styles.Widgets.Button.container}
                                            title='Log In'
                                            onPress={() => {
                                                //if (DevelopmentConstants.ENABLE_DEVELOPMENT_MODE && DevelopmentConstants.STATE_AUTO_LOG_IN) {
                                                //    setShowCircleLoadingBar(true);
                                                //    componentMakeLogInRequest(
                                                //            DevelopmentConstants.STATE_AUTO_LOG_IN_USER_NAME,
                                                //            DevelopmentConstants.STATE_AUTO_LOG_IN_USER_PASSWORD,
                                                //            DevelopmentConstants.STATE_AUTO_LOG_IN_USER_ACCOUNT_TYPE);
                                                //} else {
                                                    if (typeof userEmailAddress === 'undefined' ||
                                                                userEmailAddress === '' || userPassword === '' ||
                                                                typeof userPassword === 'undefined') {
                                                        Alert.alert(null, 'Please fill out all fields.',
                                                            [ { text: 'OK' } ],
                                                            { cancelable: false }
                                                        );
                                                    } else {
                                                        Keyboard.dismiss();
                                                        setNeedToClearPassword(true);
                                                        setShowCircleLoadingBar(true);
                                                        componentMakeLogInRequest(userEmailAddress, userPassword, fieldValueSelectedRadioButtonAccountType);
                                                    }
                                                //}
                                            }}
                                        />
                                    </View>
                                    {/*
                                        Privacy Policy and Terms of Use text
                                    */}
                                    <View
                                        style={Styles.Sections.SignUp.Text.container}>
                                        <Text
                                            style={Styles.Sections.LogInBox.PrivacyPolicyAndTermsOfUse.text}>
                                            Don't have an account? 
                                        </Text>
                                        <Text
                                            onPress={() => {
                                                Alert.alert(null, 'Which type of user would you like to sign up as?',
                                                    [
                                                        { text: 'Employer', onPress: () => {
                                                            props.navigation.navigate('SignUpName', {
                                                                'accountType': 'employee',
                                                            });
                                                        } },
                                                        { text: 'Recruiter', onPress: () => {
                                                            props.navigation.navigate('SignUpName', {
                                                                'accountType': 'recruiter',
                                                            });
                                                        } },
                                                        { text: 'Search Firm', onPress: () => {
                                                            props.navigation.navigate('SignUpName', {
                                                                'accountType': 'searchFirm',
                                                            });
                                                        } },
                                                    ],
                                                    { cancelable: true }
                                                );
                                            }}>
                                            {' '}Sign up
                                        </Text>
                                    </View>
                                </View>
                                {
                                    ( DevelopmentConstants.ENABLE_DEVELOPMENT_MODE && DevelopmentConstants.SHOW_BUILD_NUMBER )
                                            && false && !isKeyboardShown && (
                                        <View
                                            style={Styles.Sections.DevelopmentBottom.container}>
                                            <View
                                                style={Styles.Sections.DevelopmentBottom.buildNumberContainer}>
                                                <Text
                                                    style={Styles.Sections.DevelopmentBottom.buildNumberText}>
                                                    {buildVersionText}
                                                </Text>
                                            </View>
                                        </View>
                                    )
                                }
                            </View>
                        </TouchableWithoutFeedback>
                    </KeyboardAvoidingView>
                )
            }
        </View>
    );
};

export default LogInScreen;
