/*
 * File:
 *     sign-up-name-screen.js
 */

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, Image, Keyboard, KeyboardAvoidingView, Linking, Platform, Switch, Text, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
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
import Styles from './sign-up-name-screen-styles';

const SignUpNameScreen = (props) => {
    const refInputFieldLastName = useRef();
    const refInputFieldEmailAddress = useRef();
    const refInputFieldPhoneNumber = useRef();
    const [userFirstName, setUserFirstName] = useState();
    const [userLastName, setUserLastName] = useState();
    const [userEmailAddress, setUserEmailAddress] = useState();
    const [userPhoneNumber, setUserPhoneNumber] = useState();
    
    useEffect(() => {
        ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentVisibleScreenName(props.route.name));

        const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
            props.navigation.goBack(null);
            return true;
        });

        return () => {
            ReduxStore.dispatch(ReducerActions.AppState.General.setCurrentVisibleScreenName(undefined));
            backHandler.remove();
        }
    }, []);

    const NAME_REGEXP = /^([a-zA-Z\-]{2,40})$/
    const PHONE_NUMBER_REGEXP = /^((\\+[1-9]{1,4}[ \\-]*)|(\\([0-9]{2,3}\\)[ \\-]*)|([0-9]{2,4})[ \\-]*)*?[0-9]{3,4}?[ \\-]*[0-9]{3,4}?$/
    //const PHONE_NUMBER_REGEXP = /^([0-9\(\)-\s]{10,})$/
  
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
            <KeyboardAvoidingView
                behavior={'height'}
                style={Styles.Screen.contentContainer}>
                <TouchableWithoutFeedback
                    onPress={Keyboard.dismiss}>
                    <View
                        style={[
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
                                    Please enter your details
                                </Text>
                            </View>

                            <Text
                                style={Styles.Sections.SignUpCenterBox.FirstInputFieldLabel.text}>
                                First name
                            </Text>
                            <InputField
                                onChangeText={(val) => {
                                    setUserFirstName(val);
                                }}
                                returnKeyType={'next'}
                                // onSubmitEditing={() => { console.log(refInputFieldLastName);}}
                                blurOnSubmit={false}
                            />
                            <Text
                                style={Styles.Sections.SignUpCenterBox.OtherInputFieldLabel.text}>
                                Last name
                            </Text>
                            <InputField
                                componentRef={refInputFieldLastName}
                                onChangeText={(val) => {
                                    setUserLastName(val);
                                }}
                                returnKeyType={'next'}
                            />
                            <Text
                                style={Styles.Sections.SignUpCenterBox.OtherInputFieldLabel.text}>
                                Email address
                            </Text>
                            <InputField
                                componentRef={refInputFieldEmailAddress}
                                autoCapitalize='none'
                                onChangeText={(val) => {
                                    setUserEmailAddress(val);
                                }}
                                returnKeyType={'next'}
                            />
                            <Text
                                style={Styles.Sections.SignUpCenterBox.OtherInputFieldLabel.text}>
                                Phone number (optional)
                            </Text>
                            <InputField
                                componentRef={refInputFieldPhoneNumber}
                                keyboardType='numeric'
                                onChangeText={(val) => {
                                    setUserPhoneNumber(val);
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
                                        if (userFirstName === undefined || userFirstName === '' ||
                                                userLastName === undefined || userLastName === '' ||
                                                userEmailAddress === undefined || userEmailAddress === '') {
                                            Alert.alert(null, 'Please fill out all fields.',
                                                  [ { text: 'OK' } ],
                                                  { cancelable: false }
                                            );
                                        } else if (!NAME_REGEXP.test(userFirstName)) {
                                            Alert.alert(null, 'First name invalid.',
                                                  [ { text: 'OK' } ],
                                                  { cancelable: false }
                                            );
                                        } else if (!NAME_REGEXP.test(userLastName)) {
                                            Alert.alert(null, 'Last name invalid.',
                                                  [ { text: 'OK' } ],
                                                  { cancelable: false }
                                            );
                                        } else if (!userEmailAddress.includes('@')) {
                                            Alert.alert(null, 'Email invalid.',
                                                  [ { text: 'OK' } ],
                                                  { cancelable: false }
                                            );
                                        } else {
                                            let phoneNumberFrmtd;
                                            if (userPhoneNumber !== undefined && userPhoneNumber !== '') {
                                                phoneNumberFrmtd = userPhoneNumber.replace(/[^0-9]/g, '');
                                                if (!/^([0-9]{10})$/.test(phoneNumberFrmtd)) {
                                                    Alert.alert(null, 'Phone number invalid.',
                                                          [ { text: 'OK' } ],
                                                          { cancelable: false }
                                                    );
                                                    return;
                                                }
                                            }

                                            let screenToNavTo;
                                            if (props.route.params.accountType === 'employee' || props.route.params.accountType === 'searchFirm') {
                                                screenToNavTo = 'SignUpCompanyInfo';
                                            } else {
                                                screenToNavTo = 'SignUpAgreement';
                                            }
                                            props.navigation.navigate(screenToNavTo,  {
                                                ...props.route.params,
                                                'firstName': userFirstName.trim(),
                                                'lastName': userLastName.trim(),
                                                'emailAddress': userEmailAddress.trim(),
                                                'phoneNumber': phoneNumberFrmtd,
                                            });
                                        }
                                    }}
                                />
                            </View>
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </KeyboardAvoidingView>
        </View>
    );
};

export default SignUpNameScreen;
