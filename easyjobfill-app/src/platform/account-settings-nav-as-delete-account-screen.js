/**
 * File:
 *     account-settings-nav-as-delete-account-screen.js
 */

import * as React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  BackHandler,
  Keyboard,
  ScrollView,
  Text,
  TextInput,
  View,
  Platform,
} from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import { useSelector } from 'react-redux';
import ReducerActions from '../database/actions/reducer-actions';
import ReduxStore from '../database/redux-store';
import * as EjfApi from '../rest-api/easyjobfill-api';
import { DevelopmentConstants } from '../constants';
import { RestApiConstants } from '../rest-api';
import * as AppUtils from '../utils/app-utils';
import { AppDimens } from './constants';
import AppStyles from './constants/app-styles';
import {
  Button,
  CircleLoadingBar,
  Spacer,
  TransparentCircleLoadingBar,
} from './global';
import Header from './global/header';
import InputField from './global/input-field';
import Styles from './account-settings-screen-styles';

const AccountSettingsNavASDeleteAccountScreen = (props) => {
  const reduxStoreAppStateState = useSelector((state) => state.appState);
  const [
    statusDidClickDeleteAccountButton,
    setStatusDidClickDeleteAccountButton,
  ] = useState(false);
  const [
    configShowTransparentCircleLoadingBar,
    setConfigShowTransparentCircleLoadingBar,
  ] = useState(false);
  const [fieldValueUserName, setFieldValueUserName] = useState();
  const [fieldValuePassword, setFieldValuePassword] = useState();

  useEffect(() => {
    ReduxStore.dispatch(
      ReducerActions.AppState.General.setCurrentVisibleScreenName(
        props.route.name
      )
    );

    // Note that the user will not be logged in if the user's token was found
    // to be expired on another screen.
    if (AppUtils.isUserLoggedIn()) {
      if (
        !DevelopmentConstants.ENABLE_DEVELOPMENT_MODE &&
        AppUtils.isUserTokenExpired()
      ) {
        AppUtils.logOutUser(props, true);
      }
    }

    return () => {
      ReduxStore.dispatch(
        ReducerActions.AppState.General.setCurrentVisibleScreenName(undefined)
      );
    };
  }, []);

  return (
    <View style={AppStyles.Screen.container}>
      <Header
        {...props}
        title={'Delete Account'}
        enableBackButton={true}
        hideRightImage={true}
        setConfigShowSettingsDialog={false}
      />
      {configShowTransparentCircleLoadingBar && (
        <TransparentCircleLoadingBar title={'Deleting account'} />
      )}
      <ScrollView
        keyboardShouldPersistTaps={'handled'}
        automaticallyAdjustKeyboardInsets={true}
        contentContainerStyle={AppStyles.Screen.padding}
      >
        <Spacer height={moderateScale(18, AppDimens.SCALE_FACTOR)} />

        {(!statusDidClickDeleteAccountButton && (
          <>
            <Text style={Styles.Text.label}>
              Click the button below to start the deletion process.
            </Text>
          </>
        )) || (
          <>
            <Text style={Styles.Text.label}>
              Please enter your username and password and then click Delete to
              delete your account. This will cancel any active subscriptions you
              might have.
            </Text>
            <Spacer height={moderateScale(46, AppDimens.SCALE_FACTOR)} />
            <Text style={Styles.Text.label}>Username</Text>
            <Spacer height={moderateScale(6, AppDimens.SCALE_FACTOR)} />
            <InputField
              inputType='alphanumeric'
              initialText={fieldValueUserName}
              onChangeText={(val) => {
                setFieldValueUserName(val.trim());
              }}
              returnKeyType={'done'}
            />
            <Spacer height={moderateScale(24, AppDimens.SCALE_FACTOR)} />
            <Text style={Styles.Text.label}>Password</Text>
            <Spacer height={moderateScale(6, AppDimens.SCALE_FACTOR)} />
            <InputField
              inputType='alphanumeric'
              initialText={fieldValuePassword}
              onChangeText={(val) => {
                setFieldValuePassword(val.trim());
              }}
              returnKeyType={'done'}
            />
          </>
        )}

        <Spacer height={moderateScale(20, AppDimens.SCALE_FACTOR)} />
        <View style={AppStyles.General.rightAligned}>
          <Button
            style={[
              Styles.Widgets.Button.container,
              {
                marginTop: moderateScale(54, AppDimens.SCALE_FACTOR),
              },
            ]}
            title={'Delete Account'}
            onPress={async () => {
              if (!statusDidClickDeleteAccountButton) {
                setStatusDidClickDeleteAccountButton(true);
                return;
              }

              if (
                typeof fieldValueUserName === 'undefined' ||
                fieldValueUserName === ''
              ) {
                Alert.alert(
                  null,
                  'Please enter your username.',
                  [{ text: 'OK' }],
                  { cancelable: false }
                );
              } else if (!/^([a-zA-Z0-9]{4,30})$/.test(fieldValueUserName)) {
                Alert.alert(null, 'Username invalid.', [{ text: 'OK' }], {
                  cancelable: false,
                });
              } else if (
                typeof fieldValuePassword === 'undefined' ||
                fieldValuePassword === ''
              ) {
                Alert.alert(
                  null,
                  'Please enter your password.',
                  [{ text: 'OK' }],
                  { cancelable: false }
                );
              } else if (
                !/^([a-zA-Z0-9\!\@\#\$\%\^\&\*\(\)\_\-\;\:]{4,24})$/.test(
                  fieldValuePassword
                )
              ) {
                Alert.alert(null, 'Password invalid.', [{ text: 'OK' }], {
                  cancelable: false,
                });
              } else {
                if (
                  false &&
                  Platform.OS !== 'ios' &&
                  !(await AppUtils.checkIfHasInternet())
                ) {
                  Alert.alert(
                    'No internet',
                    'Please make sure you are connected to the internet.',
                    [{ text: 'OK' }],
                    { cancelable: false }
                  );
                  return;
                }

                Keyboard.dismiss();

                setConfigShowTransparentCircleLoadingBar(true);

                EjfApi.makeDeleteUserAccountRequestAsync(
                  fieldValueUserName,
                  fieldValuePassword,
                  (success, responseBodyJson, userMessage) => {
                    setConfigShowTransparentCircleLoadingBar(false);

                    if (success) {
                      let baseMesg =
                        'Your account has been deleted successfully.';
                      Alert.alert(
                        null,
                        baseMesg,
                        [
                          {
                            text: 'OK',
                            onPress: () => {
                              AppUtils.logOutUser(props);
                            },
                          },
                        ],
                        { cancelable: false }
                      );
                    } else {
                      Alert.alert(
                        'Failed to delete your account.',
                        userMessage,
                        [{ text: 'OK' }],
                        { cancelable: false }
                      );
                    }
                  }
                );
              }
            }}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default AccountSettingsNavASDeleteAccountScreen;
