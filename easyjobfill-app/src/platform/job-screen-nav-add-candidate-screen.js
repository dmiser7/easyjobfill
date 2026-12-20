/**
 * File:
 *     job-screen-nav-add-candidate-screen.js
 */

import * as React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  BackHandler,
  FlatList,
  Keyboard,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import { useSelector } from 'react-redux';
import AssetImages from '../../assets/images';
import AsyncStorageKeys from '../database/async-storage-keys';
import ReducerActions from '../database/actions/reducer-actions';
import ReduxStore from '../database/redux-store';
import * as EjfApi from '../rest-api/easyjobfill-api';
import { DevelopmentConstants } from '../constants';
import { RestApiConstants } from '../rest-api';
import * as AppUtils from '../utils/app-utils';
import * as StringUtils from '../utils/string-utils';
import { DateUtils, PhoneNumberUtils } from '../utils';
import { AppColors, AppDimens } from './constants';
import AppStyles from './constants/app-styles';
import CircleFloatingButton from './global/circle-floating-button';
import {
  Button,
  CircleLoadingBar,
  Spacer,
  TransparentCircleLoadingBar,
} from './global';
import Dialog from './global/dialog';
import Footer from './global/footer';
import Header from './global/header';
import InputField from './global/input-field';
import UiGlobalDimens from './global/dimens';
import UiGlobalStyles from './global/styles';
import Svgs from '../../assets/svgs/svgs';
import { ScreenUtils } from './utils';
import Styles from './job-screen-nav-add-candidate-screen-styles';

const NAME_REGEXP = /^([a-zA-Z\-\(\)\s]{3,})$/;
const PHONE_NUMBER_REGEXP =
  /^((\\+[1-9]{1,4}[ \\-]*)|(\\([0-9]{2,3}\\)[ \\-]*)|([0-9]{2,4})[ \\-]*)*?[0-9]{3,4}?[ \\-]*[0-9]{3,4}?$/;
//const PHONE_NUMBER_REGEXP = /^([0-9\(\)-\s]{10,})$/

const JobScreenNavAddCandidateScreen = (props) => {
  const reduxStoreAppStateState = useSelector((state) => state.appState);
  const SCREEN_PARAM_JOB = props.route.params.job;
  const [configShowSettingsDialog, setConfigShowSettingsDialog] =
    useState(false);
  const [
    configShowTransparentCircleLoadingBar,
    setConfigShowTransparentCircleLoadingBar,
  ] = useState(false);
  const [statusIsKeyboardShown, setStatusIsKeyboardShown] = useState(false);
  const [statusWasFieldEdited, setStatusWasFieldEdited] = useState(false);
  const [fieldValueFirstName, setFieldValueFirstName] = useState();
  const [fieldValueLastName, setFieldValueLastName] = useState();
  const [fieldValuePhoneNumber, setFieldValuePhoneNumber] = useState();
  const [fieldValueEmailAddress, setFieldValueEmailAddress] = useState();
  const [
    fieldValueResumeFileSelectedFileJsonObject,
    setFieldValueResumeFileSelectedFileJsonObject,
  ] = useState();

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

    const keyboardDidShowListn = Keyboard.addListener('keyboardDidShow', () => {
      setStatusIsKeyboardShown(true);
    });
    const keyboardDidHideListn = Keyboard.addListener('keyboardDidHide', () => {
      setStatusIsKeyboardShown(false);
    });
    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (statusIsKeyboardShown) {
          Keyboard.dismiss();
        } else {
          // statusWasFieldEdited does not get updated here.
          //if (statusWasFieldEdited) {
          Alert.alert(
            null,
            'Are you sure you want to exit?',
            [
              { text: 'Cancel' },
              {
                text: 'Exit',
                onPress: () => {
                  props.navigation.goBack(null);
                },
              },
            ],
            { cancelable: true }
          );
          //} else {
          //    props.navigation.goBack(null);
          //}
        }
        return true;
      }
    );

    return () => {
      backHandler.remove();
      keyboardDidShowListn.remove();
      keyboardDidHideListn.remove();
      ReduxStore.dispatch(
        ReducerActions.AppState.General.setCurrentVisibleScreenName(undefined)
      );
    };
  }, []);

  function convertFieldStringMultilineValuesToArray(string) {
    let stringSplit = string.split('\n');
    let finalArray = [];
    for (const strn of stringSplit) {
      let strnFrmtd = strn.trim();
      if (/^.*[A-Za-z0-9].*/.test(strnFrmtd)) {
        finalArray.push(strnFrmtd);
      }
    }
    return finalArray;
  }

  return (
    <View style={AppStyles.Screen.container}>
      <Header
        {...props}
        title={'Add Candidate'}
        enableBackButton={true}
        enableBackButtonConfirmation={statusWasFieldEdited}
        setConfigShowSettingsDialog={setConfigShowSettingsDialog}
      />
      {configShowSettingsDialog && (
        <Dialog
          type={'list'}
          data={ScreenUtils.getHeaderSettingsListDialogLogOutListItems(
            props,
            setConfigShowSettingsDialog
          )}
        />
      )}
      {configShowTransparentCircleLoadingBar && (
        <TransparentCircleLoadingBar title={'Adding candidate'} />
      )}
      <ScrollView
        keyboardShouldPersistTaps={'handled'}
        automaticallyAdjustKeyboardInsets={true}
        contentContainerStyle={AppStyles.Screen.padding}
      >
        <Spacer
          height={
            UiGlobalDimens.InputField.Parent.Container.firstWidgetMarginTop
          }
        />
        <Text style={UiGlobalStyles.Text.label}>First name</Text>
        <InputField
          inputType='alphanumeric'
          initialText={fieldValueFirstName}
          onChangeText={(val) => {
            setFieldValueFirstName(val.trim());
            setStatusWasFieldEdited(true);
          }}
          returnKeyType={'done'}
        />
        <Spacer height={UiGlobalDimens.General.separationMargin} />
        <Text style={UiGlobalStyles.Text.label}>Last name</Text>
        <InputField
          inputType='alphanumeric'
          initialText={fieldValueLastName}
          onChangeText={(val) => {
            setFieldValueLastName(val.trim());
            setStatusWasFieldEdited(true);
          }}
          returnKeyType={'done'}
        />
        <Spacer height={UiGlobalDimens.General.separationMargin} />
        <Text style={UiGlobalStyles.Text.label}>Phone number</Text>
        <InputField
          keyboardType='numeric'
          initialText={fieldValuePhoneNumber}
          onChangeText={(val) => {
            setFieldValuePhoneNumber(val.trim());
          }}
          returnKeyType={'done'}
        />
        <Spacer height={UiGlobalDimens.General.separationMargin} />
        <Text style={UiGlobalStyles.Text.label}>Email address</Text>
        <InputField
          inputType='alphanumeric'
          initialText={fieldValueEmailAddress}
          onChangeText={(val) => {
            setFieldValueEmailAddress(val.trim());
            setStatusWasFieldEdited(true);
          }}
          returnKeyType={'done'}
        />
        <Spacer height={moderateScale(50, AppDimens.SCALE_FACTOR)} />
        <Button
          style={[
            Styles.Widgets.Button.container,
            {
              width: '100%',
            },
          ]}
          title={'Select Resume'}
          onPress={async () => {
            let result = await DocumentPicker.getDocumentAsync({
              type: ['application/pdf'],
            });
            let firstFileJsonObje = result.assets[0];
            /*
                        {
                            "size": 3028,
                            "name": "sample.pdf",
                            "uri": "file:///data/user/0/host.exp.exponent/cache/DocumentPicker/a7ef2142-7871-4beb-a676-84b58af3f1c5.pdf",
                            "mimeType": "application/pdf"
                        }
                        */
            setFieldValueResumeFileSelectedFileJsonObject(firstFileJsonObje);
          }}
        />
        {typeof fieldValueResumeFileSelectedFileJsonObject !== 'undefined' && (
          <>
            <Spacer height={UiGlobalDimens.General.mediumSeparationMargin} />
            <Text style={UiGlobalStyles.Text.fieldMetadataLabel}>
              {fieldValueResumeFileSelectedFileJsonObject.name}
            </Text>
          </>
        )}

        <View style={AppStyles.General.rightAligned}>
          <Button
            style={[
              Styles.Widgets.Button.container,
              {
                marginTop: moderateScale(54, AppDimens.SCALE_FACTOR),
              },
            ]}
            title={'Add Candidate'}
            onPress={async () => {
              if (
                typeof fieldValueFirstName === 'undefined' ||
                fieldValueFirstName === ''
              ) {
                Alert.alert(
                  null,
                  'Please add a first name.',
                  [{ text: 'OK' }],
                  { cancelable: false }
                );
              } else if (!NAME_REGEXP.test(fieldValueFirstName)) {
                Alert.alert(null, 'First name invalid.', [{ text: 'OK' }], {
                  cancelable: false,
                });
              } else if (
                typeof fieldValueLastName === 'undefined' ||
                fieldValueLastName === ''
              ) {
                Alert.alert(null, 'Please add a last name.', [{ text: 'OK' }], {
                  cancelable: false,
                });
              } else if (!NAME_REGEXP.test(fieldValueLastName)) {
                Alert.alert(null, 'Last name invalid.', [{ text: 'OK' }], {
                  cancelable: false,
                });
              } else if (
                typeof fieldValuePhoneNumber === 'undefined' ||
                fieldValuePhoneNumber === ''
              ) {
                Alert.alert(
                  null,
                  'Please add a phone number.',
                  [{ text: 'OK' }],
                  { cancelable: false }
                );
              } else if (
                typeof fieldValueEmailAddress === 'undefined' ||
                fieldValueEmailAddress === ''
              ) {
                Alert.alert(
                  null,
                  'Please add an email address.',
                  [{ text: 'OK' }],
                  { cancelable: false }
                );
              } else if (!fieldValueEmailAddress.includes('@')) {
                Alert.alert(null, 'Email address invalid.', [{ text: 'OK' }], {
                  cancelable: false,
                });
              } else {
                let phoneNumberFrmtd = fieldValuePhoneNumber.replace(
                  /[^0-9]/g,
                  ''
                );
                if (!/^([0-9]{10})$/.test(phoneNumberFrmtd)) {
                  Alert.alert(null, 'Phone number invalid.', [{ text: 'OK' }], {
                    cancelable: false,
                  });
                  return;
                }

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
                let newCandidate = {
                  data: {
                    candidate: {
                      firstName:
                        fieldValueFirstName.charAt(0).toUpperCase() +
                        fieldValueFirstName.slice(1),
                      lastName:
                        fieldValueLastName.charAt(0).toUpperCase() +
                        fieldValueLastName.slice(1),
                      countryCode: 1,
                      phoneNumber: phoneNumberFrmtd,
                      emailAddress: fieldValueEmailAddress,
                    },
                    other: {
                      jobId: SCREEN_PARAM_JOB.id,
                    },
                  },
                  uploadFile: fieldValueResumeFileSelectedFileJsonObject,
                };

                setConfigShowTransparentCircleLoadingBar(true);

                EjfApi.makeAddCandidateRequestAsync(
                  newCandidate,
                  (success, responseBodyJson, userMessage) => {
                    setConfigShowTransparentCircleLoadingBar(false);

                    if (success) {
                      let baseMesg = 'Candidate added successfully';
                      ScreenUtils.compMakeGetCandidatesReqsAndNavgBackToParentScreenAsync(
                        props,
                        setConfigShowTransparentCircleLoadingBar,
                        newCandidate,
                        undefined,
                        baseMesg + '.',
                        baseMesg + ' but failed to get new candidate data.'
                      );
                    } else {
                      Alert.alert(
                        'Failed to add candidate.',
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

export default JobScreenNavAddCandidateScreen;
