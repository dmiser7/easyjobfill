/*
 * File:
 *     sign-up-agreement-screen.js
 */

import * as React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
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
import { Button, CircleLoadingBar, Spacer } from './global';
import Checkbox from './global/checkbox';
import SignUpHeader from './global/header-sign-up';
import InputField from './global/input-field';
import UiGlobalStyles from './global/styles';
import Styles from './sign-up-agreement-screen-styles';

const SignUpAgreementScreen = (props) => {
    const [statusWasTermsOfUseLinkButtonClicked, setStatusWasTermsOfUseLinkButtonClicked] = useState(false);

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
                    </View>
                    
                    <View
                        style={Styles.Sections.SignUpCenterBox.CenterContent.container}>
                        <Text
                            style={Styles.Sections.SignUpCenterBox.CenterContent.text}>
                            Please sign our terms of use agreement to continue.
                        </Text>
                        <Spacer
                            height={moderateScale(40, AppDimens.SCALE_FACTOR)}
                        />
                        <Text
                            style={Styles.Sections.SignUpCenterBox.CenterContent.textLink}
                            onPress={() => {
                                let url;
                                if (props.route.params.accountType === 'employee') {
                                    url = 'https://us.services.docusign.net/webforms-ux/v1.0/forms/e5b62c0d3c37684a7ab7914bf130a29b';
                                } else if (props.route.params.accountType === 'searchFirm') {
                                    url = 'https://us.services.docusign.net/webforms-ux/v1.0/forms/9a4721b424eb99374c8735deb1af70d6';
                                } else if (props.route.params.accountType === 'recruiter') {
                                    url = 'https://us.services.docusign.net/webforms-ux/v1.0/forms/c28787b49047ee790d163e866907057d';
                                }
                                Linking.openURL(url);
                                setStatusWasTermsOfUseLinkButtonClicked(true);
                            }}>
                            {' '}Terms of use and fees
                        </Text>
                    </View>

                    <View
                        style={Styles.Sections.SignUpCenterBox.NextButton.container}>
                        <Button
                            style={
                                statusWasTermsOfUseLinkButtonClicked ?
                                        Styles.Widgets.Button.container : Styles.Widgets.ButtonDarkBlue.container
                            }
                            title='Next'
                            disabled={!statusWasTermsOfUseLinkButtonClicked}
                            onPress={() => {
                                props.navigation.navigate('SignUpUsername',  {
                                    ...props.route.params,
                                });
                            }}
                        />
                    </View>
                </View>
            </View>
        </View>
    );
};

export default SignUpAgreementScreen;
