/**
 * File:
 *     account-settings-nav-as-change-phone-number-screen.js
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
import { PhoneNumberUtils } from '../utils';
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

const AccountSettingsNavASChangePhoneNumberScreen = (props) => {
  const reduxStoreAppStateState = useSelector((state) => state.appState);
  const [
    configShowTransparentCircleLoadingBar,
    setConfigShowTransparentCircleLoadingBar,
  ] = useState(false);
  const [fieldValuePhoneNumber, setFieldValuePhoneNumber] = useState();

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
        title={'Change Phone Number'}
        enableBackButton={true}
        hideRightImage={true}
        setConfigShowSettingsDialog={false}
      />
      {configShowTransparentCircleLoadingBar && (
        <TransparentCircleLoadingBar title={'Changing phone number'} />
      )}
      <ScrollView
        keyboardShouldPersistTaps={'handled'}
        automaticallyAdjustKeyboardInsets={true}
        contentContainerStyle={AppStyles.Screen.padding}
      >
        <Spacer height={moderateScale(18, AppDimens.SCALE_FACTOR)} />
        <Text style={Styles.Text.label}>Current phone number</Text>
        <Spacer height={moderateScale(10, AppDimens.SCALE_FACTOR)} />
        <Text style={Styles.Text.content}>
          {PhoneNumberUtils.formatPhoneNumberToPrettyString(
            ReduxStore.getState().ejfRequestData[
              RestApiConstants.RequestUris.LOG_IN_USER
            ].user.phoneNumber
          )}
        </Text>
        <Spacer height={moderateScale(46, AppDimens.SCALE_FACTOR)} />
        <Text style={Styles.Text.label}>New phone number</Text>
        <Spacer height={moderateScale(6, AppDimens.SCALE_FACTOR)} />
        <InputField
          keyboardType='numeric'
          initialText={fieldValuePhoneNumber}
          onChangeText={(val) => {
            setFieldValuePhoneNumber(val.trim());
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
                typeof fieldValuePhoneNumber === 'undefined' ||
                fieldValuePhoneNumber === ''
              ) {
                Alert.alert(
                  null,
                  'Please enter a phone number.',
                  [{ text: 'OK' }],
                  { cancelable: false }
                );
              } else if (!/^([0-9]{10})$/.test(fieldValuePhoneNumber)) {
                Alert.alert(null, 'Phone number invalid.', [{ text: 'OK' }], {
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
                  countryCode: 1,
                  phoneNumber: fieldValuePhoneNumber,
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
                              phoneNumber: fieldValuePhoneNumber,
                            },
                          }
                        )
                      );

                      let baseMesg = 'Phone number changed successfully.';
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
                        'Failed to update phone number.',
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

export default AccountSettingsNavASChangePhoneNumberScreen;
