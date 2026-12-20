/*
 * File:
 *     sign-up-company-info-screen.js
 */

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Alert, BackHandler, Image, Keyboard, Linking, Platform, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import ModalSelector from 'react-native-modal-selector';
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
import Styles from './sign-up-company-info-screen-styles';

const SignUpCompanyInfoScreen = (props) => {
    const NUMBER_OF_EMPLOYEES_RANGES = Object.freeze([
        { key: '0-10', label: '0 - 10', },
        { key: '11-50', label: '11 - 50', },
        { key: '51-200', label: '51 - 200', },
        { key: '201-500', label: '201 - 500', },
        { key: '501-1000', label: '501 - 1000', },
        { key: '1001-5000', label: '1001 - 5000', },
        { key: '5001-10000', label: '5001 - 10,000', },
        { key: '10001+', label: '10,001+', },
    ]);
    const [fieldValueCompanyName, setFieldValueCompanyName] = useState();
    const [fieldValueSelectedNumberOfEmployeesRange, setFieldValueSelectedNumberOfEmployeesRange] = useState(NUMBER_OF_EMPLOYEES_RANGES[0]);
    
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
                            Please enter your company details
                        </Text>
                    </View>

                    <Text
                        style={Styles.Sections.SignUpCenterBox.FirstInputFieldLabel.text}>
                        Company name
                    </Text>
                    <InputField
                        onChangeText={(val) => {
                            setFieldValueCompanyName(val);
                        }}
                        returnKeyType={'done'}
                    />
                    <Text
                        style={Styles.Sections.SignUpCenterBox.OtherInputFieldLabel.text}>
                        Number of employees
                    </Text>
                    <ModalSelector
                        style={UiGlobalStyles.Dropdown.container}
                        sectionStyle={UiGlobalStyles.DropdownItem.container}
                        sectionTextStyle={UiGlobalStyles.DropdownItem.text}
                        optionStyle={UiGlobalStyles.DropdownItem.container}
                        optionTextStyle={UiGlobalStyles.DropdownItem.text}
                        cancelStyle={UiGlobalStyles.DropdownItem.container}
                        cancelTextStyle={UiGlobalStyles.DropdownItem.text}
                        data={NUMBER_OF_EMPLOYEES_RANGES}
                        supportedOrientateions={['portrait']}
                        accessible={true}
                        scrollViewAccessibilityLabel={'Scrollable options'}
                        cancelButtonAccessibilityLabel={'Cancel Button'}
                        onChange={(option) => {
                            setFieldValueSelectedNumberOfEmployeesRange(option);
                        }}>
                        <View
                            style={UiGlobalStyles.Dropdown.contentContainer}>
                            <TextInput
                                style={UiGlobalStyles.Dropdown.text}
                                editable={false}
                                value={fieldValueSelectedNumberOfEmployeesRange.label}
                            />
                            <View
                                style={UiGlobalStyles.Dropdown.rightIcon}
                            />
                        </View>
                    </ModalSelector>

                    <View
                        style={Styles.Sections.SignUpCenterBox.NextButton.container}>
                        <Button
                            style={Styles.Widgets.Button.container}
                            title='Next'
                            onPress={() => {
                                if (typeof fieldValueCompanyName === 'undefined' || fieldValueCompanyName === '') {
                                    Alert.alert(null, 'Please fill out all fields.',
                                          [ { text: 'OK' } ],
                                          { cancelable: false }
                                    );
                                } else if (!/^([a-zA-Z0-9 ,.\-']{2,40})$/.test(fieldValueCompanyName)) {
                                    Alert.alert(null, 'Company name invalid.',
                                          [ { text: 'OK' } ],
                                          { cancelable: false }
                                    );
                                } else if (typeof fieldValueSelectedNumberOfEmployeesRange === 'undefined') {
                                    Alert.alert(null, 'Please select the number of employees.',
                                          [ { text: 'OK' } ],
                                          { cancelable: false }
                                    );
                                } else {
                                    props.navigation.navigate('SignUpAgreement',  {
                                        ...props.route.params,
                                        'companyName': fieldValueCompanyName,
                                        'numberOfEmployeesRange': fieldValueSelectedNumberOfEmployeesRange,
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

export default SignUpCompanyInfoScreen;
