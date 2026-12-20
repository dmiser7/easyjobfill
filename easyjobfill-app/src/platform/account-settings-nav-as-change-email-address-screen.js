/**
 * File:
 *     account-settings-nav-as-change-email-address-screen.js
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

const AccountSettingsNavASChangeEmailAddressScreen = (props) => {
  const reduxStoreAppStateState = useSelector((state) => state.appState);
  const [
    configShowTransparentCircleLoadingBar,
    setConfigShowTransparentCircleLoadingBar,
  ] = useState(false);
  const [fieldValueEmailAddress, setFieldValueEmailAddress] = useState();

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
        title={'Change Email Address'}
        enableBackButton={true}
        hideRightImage={true}
        setConfigShowSettingsDialog={false}
      />
      {configShowTransparentCircleLoadingBar && (
        <TransparentCircleLoadingBar title={'Changing email address'} />
      )}
      <ScrollView
        keyboardShouldPersistTaps={'handled'}
        automaticallyAdjustKeyboardInsets={true}
        contentContainerStyle={AppStyles.Screen.padding}
      >
        <Spacer height={moderateScale(18, AppDimens.SCALE_FACTOR)} />
        <Text style={Styles.Text.label}>Current email address</Text>
        <Spacer height={moderateScale(10, AppDimens.SCALE_FACTOR)} />
        <Text style={Styles.Text.content}>
          {
            ReduxStore.getState().ejfRequestData[
              RestApiConstants.RequestUris.LOG_IN_USER
            ].user.emailAddress
          }
        </Text>
        <Spacer height={moderateScale(46, AppDimens.SCALE_FACTOR)} />
        <Text style={Styles.Text.label}>New email address</Text>
        <Spacer height={moderateScale(6, AppDimens.SCALE_FACTOR)} />
        <InputField
          inputType='alphanumeric'
          initialText={fieldValueEmailAddress}
          onChangeText={(val) => {
            setFieldValueEmailAddress(val.trim());
          }}
          returnKeyType={'done'}
        />

        <Spacer height={moderateScale(14, AppDimens.SCALE_FACTOR)} />
        <View style={AppStyles.General.rightAligned}>
          <Button
            style={[
              Styles.Widgets.Button.container,
              {
                marginTop: moderateScale(54, AppDimens.SCALE_FACTOR),
              },
            ]}
            title={'Update'}
            onPress={async () => {
              if (
                typeof fieldValueEmailAddress === 'undefined' ||
                fieldValueEmailAddress === ''
              ) {
                Alert.alert(
                  null,
                  'Please enter an email address.',
                  [{ text: 'OK' }],
                  { cancelable: false }
                );
              } else if (!fieldValueEmailAddress.includes('@')) {
                Alert.alert(null, 'Email address invalid.', [{ text: 'OK' }], {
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

                // Note: We cannot use null values as they get interpreted as the
                // string "null" by RESTEasy in the backend.
                let updatedUser = {
                  emailAddress: fieldValueEmailAddress,
                };

                setConfigShowTransparentCircleLoadingBar(true);

                EjfApi.makeUpdateUserRequestAsync(
                  updatedUser,
                  (success, responseBodyJson, userMessage) => {
                    setConfigShowTransparentCircleLoadingBar(false);

                    if (success) {
                      ReduxStore.dispatch(
                        ReducerActions.EjfRequestData.setData(
                          RestApiConstants.RequestUris.LOG_IN_USER,
                          {
                            ...ReduxStore.getState().ejfRequestData[
                              RestApiConstants.RequestUris.LOG_IN_USER
                            ],
                            user: {
                              ...ReduxStore.getState().ejfRequestData[
                                RestApiConstants.RequestUris.LOG_IN_USER
                              ].user,
                              emailAddress: fieldValueEmailAddress,
                            },
                          }
                        )
                      );

                      let baseMesg = 'Email address changed successfully.';
                      Alert.alert(
                        null,
                        baseMesg,
                        [
                          {
                            text: 'OK',
                            onPress: () => {
                              props.navigation.navigate('AccountSettings');
                            },
                          },
                        ],
                        { cancelable: false }
                      );
                    } else {
                      Alert.alert(
                        'Failed to update email address.',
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

export default AccountSettingsNavASChangeEmailAddressScreen;
