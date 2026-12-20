/**
 * File:
 *     job-screen-nav-candidate-summary-screen.js
 */

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  BackHandler,
  FlatList,
  Keyboard,
  Linking,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { moderateScale } from 'react-native-size-matters';
import {
  actions,
  RichEditor,
  RichToolbar,
} from 'react-native-pell-rich-editor';
import ModalSelector from 'react-native-modal-selector';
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
import { ScreenUtils } from './utils';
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
import Styles from './job-screen-styles';

const JobScreenNavCandidateSummaryScreen = (props) => {
  const CANDIDATE_STATUS = Object.freeze([
    { key: 'inReview', label: 'In Review' },
    { key: 'attemptedContact', label: 'Attempted Contact' },
    { key: 'interviewScheduled', label: 'Interview Scheduled' },
    { key: 'noResponseFromCandidate', label: 'No Response from Candidate' },
    { key: 'declinedOffer', label: 'Declined Offer' },
    { key: 'acceptedOffer', label: 'Accepted Offer' },
    { key: 'hired', label: 'Hired' },
    { key: 'jobFilled', label: 'Job Filled' },
    { key: 'anotherCandidateHired', label: 'Another Candidate Hired' },
    { key: 'rejectedDoesNotMeetRequirements', label: 'Rejected Does Not Meet Requirements' },
    {
      key: 'rejectedMoreQualifiedCandidatesInPipeline',
      label: 'Rejected More Qualified Candidates in Pipeline',
    },
    { key: 'inRetention', label: 'In Retention' },
    { key: 'alreadyAppliedThroughAnotherSource', label: 'Already applied through another source' },
    { key: 'followUpRequest', label: 'Follow up request' },
    { key: 'commentAdded', label: 'Comment added' },
    { key: 'jobOnHold', label: 'Job on hold' },
  ]);
  const SCREEN_PARAM_JOB = props.route.params.job;
  const SCREEN_PARAM_CANDIDATE = props.route.params.candidate;
  const SCREEN_SECTION_LIST_OBJECTS = [
    { key: 'summary', label: 'Summary' },
    { key: 'resume', label: 'Resume' },
  ];
  const [configShowSettingsDialog, setConfigShowSettingsDialog] =
    useState(false);
  const [
    configShowTransparentCircleLoadingBar,
    setConfigShowTransparentCircleLoadingBar,
  ] = useState(false);
  const [statusIsKeyboardShown, setStatusIsKeyboardShown] = useState(false);
  const [statusWasPropertyUpdated, setStatusWasPropertyUpdated] =
    useState(false);
  const [selectedListObjectScreenSection, setSelectedListObjectScreenSection] =
    useState(SCREEN_SECTION_LIST_OBJECTS[0]);

  const [fieldValueFirstName, setFieldValueFirstName] = useState(
    SCREEN_PARAM_CANDIDATE.firstName
  );
  const [fieldValueLastName, setFieldValueLastName] = useState(
    SCREEN_PARAM_CANDIDATE.lastName
  );
  const [fieldValuePhoneNumber, setFieldValuePhoneNumber] = useState(
    SCREEN_PARAM_CANDIDATE.phoneNumber
  );
  const [fieldValueEmailAddress, setFieldValueEmailAddress] = useState(
    SCREEN_PARAM_CANDIDATE.emailAddress
  );
  const [
    fieldValueResumeFileSelectedFileJsonObject,
    setFieldValueResumeFileSelectedFileJsonObject,
  ] = useState();
  const [
    fieldValueSelectedCandidateStatus,
    setFieldValueSelectedCandidateStatus,
  ] = useState(CANDIDATE_STATUS[0]);
  const [fieldValueComment, setFieldValueComment] = useState(
    SCREEN_PARAM_CANDIDATE.userEmployeeComment == null
      ? undefined
      : SCREEN_PARAM_CANDIDATE.userEmployeeComment
  );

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

    for (candtStatus of CANDIDATE_STATUS) {
      if (candtStatus.key === SCREEN_PARAM_CANDIDATE.status) {
        setFieldValueSelectedCandidateStatus(candtStatus);
      }
    }

    return () => {
      ReduxStore.dispatch(
        ReducerActions.AppState.General.setCurrentVisibleScreenName(undefined)
      );
    };
  }, []);

  const ListItem = ({ listItemObject }) => {
    let createdAtFrmtd = '';
    let rowTwoText = 'No phone number';
    if (listItemObject.emailAddress != null) {
      rowTwoText = PhoneNumberUtils.formatPhoneNumberToPrettyString(
        listItemObject.phoneNumber
      );
    }
    let rowThreeText = 'No email address';
    if (listItemObject.emailAddress != null) {
      rowThreeText = listItemObject.emailAddress;
    }
    /*let rowFourText = 'N/A';
        if (listItemObject.createdAt != null) {
            let createdAtDate;
            createdAtDate = new Date(DateUtils.formatIso8601DateStringToIncludeLiterals(listItemObject.createdAt));
            if (selectedListObjectScreenSection.key === 'inReview' && new Date().getDate() != createdAtDate.getDate()) {
                createdAtFrmtd += DateUtils.formatDateToMonthDayYear(createdAtDate, true) + ' ';
            }
            createdAtFrmtd += DateUtils.formatDateToHourMinutes(createdAtDate);
            rowFourText = 'Date added: ' + createdAtFrmtd;
        }*/
    return (
      <View>
        <TouchableOpacity
          style={[
            AppStyles.General.horizontalLayout,
            AppStyles.General.spaceBetween,
            UiGlobalStyles.ListItem.container,
          ]}
          onPress={() => {
            props.navigation.navigate('CandidateSummary', {
              candidate: listItemObject,
            });
          }}
        >
          <View>
            <View
              style={[
                AppStyles.General.horizontalLayout,
                AppStyles.General.centerHorizontal,
              ]}
            >
              <Text style={AppStyles.Section.firstRowBlueText}>
                {listItemObject.firstName + ' ' + listItemObject.lastName}
              </Text>
            </View>
            {rowTwoText != '' && (
              <Text style={AppStyles.Section.contentText}>{rowTwoText}</Text>
            )}
            {rowThreeText != '' && (
              <Text style={AppStyles.Section.contentText}>{rowThreeText}</Text>
            )}
          </View>
        </TouchableOpacity>
        {/*
                    listItemObject.id === SCREEN_PARAM_CANDIDATE.candidates[SCREEN_PARAM_CANDIDATE.candidates.length - 1].id && (
                        <View style={UiGlobalStyles.List.itemSeparator} />
                    )
                */}
      </View>
    );
  };

  //let candidateStatusFrmtd = SCREEN_PARAM_CANDIDATE.status.replace(/[A-Z][a-z]*/g, str => ' ' + str.toLowerCase());
  //candidateStatusFrmtd = candidateStatusFrmtd.substring(0, 1).toUpperCase() + candidateStatusFrmtd.substring(1);
  let candidateStatusFrmtd;
  for (status of CANDIDATE_STATUS) {
    if (status.key === SCREEN_PARAM_CANDIDATE.status) {
      candidateStatusFrmtd = status.label;
    }
  }

  return (
    <View style={AppStyles.Screen.container}>
      <Header
        {...props}
        title={
          SCREEN_PARAM_CANDIDATE.firstName +
          ' ' +
          SCREEN_PARAM_CANDIDATE.lastName
        }
        enableBackButton={true}
        setConfigShowSettingsDialog={setConfigShowSettingsDialog}
      />
      {configShowTransparentCircleLoadingBar && (
        <TransparentCircleLoadingBar title={'Updating candidate...'} />
      )}
      {(selectedListObjectScreenSection.key ===
        SCREEN_SECTION_LIST_OBJECTS[0].key && (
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
          {(ReduxStore.getState().ejfRequestData[
            RestApiConstants.RequestUris.LOG_IN_USER
          ].user.accountType === 'recruiter' && (
            <>
              <Text style={UiGlobalStyles.Text.label}>First name</Text>
              <InputField
                inputType='alphanumeric'
                initialText={fieldValueFirstName}
                onChangeText={(val) => {
                  setFieldValueFirstName(val.trim());
                  setStatusWasPropertyUpdated(true);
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
                  setStatusWasPropertyUpdated(true);
                }}
                returnKeyType={'done'}
              />
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Phone number</Text>
              <InputField
                inputType='alphanumeric'
                initialText={fieldValuePhoneNumber}
                onChangeText={(val) => {
                  setFieldValuePhoneNumber(val.trim());
                  setStatusWasPropertyUpdated(true);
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
                  setStatusWasPropertyUpdated(true);
                }}
                returnKeyType={'done'}
              />
            </>
          )) || (
            <>
              <Text style={UiGlobalStyles.Text.label}>Name</Text>
              <Text style={UiGlobalStyles.Text.value}>
                {SCREEN_PARAM_CANDIDATE.firstName +
                  ' ' +
                  SCREEN_PARAM_CANDIDATE.lastName}
              </Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Phone number</Text>
              <Text style={UiGlobalStyles.Text.value}>
                {PhoneNumberUtils.formatPhoneNumberToPrettyString(
                  SCREEN_PARAM_CANDIDATE.phoneNumber
                )}
              </Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Email address</Text>
              <Text style={UiGlobalStyles.Text.value}>
                {SCREEN_PARAM_CANDIDATE.emailAddress}
              </Text>
            </>
          )}
          <Spacer height={UiGlobalDimens.General.separationMargin} />
          <Text style={UiGlobalStyles.Text.label}>Date submitted</Text>
          <Text style={UiGlobalStyles.Text.value}>
            {DateUtils.formatDateToMonthDayYear(
              new Date(SCREEN_PARAM_CANDIDATE.createdAt)
            )}
          </Text>
          <Spacer height={UiGlobalDimens.General.separationMargin} />
          <Text style={UiGlobalStyles.Text.label}>Status</Text>
          <ModalSelector
            style={UiGlobalStyles.Dropdown.container}
            sectionStyle={UiGlobalStyles.DropdownItem.container}
            sectionTextStyle={UiGlobalStyles.DropdownItem.text}
            optionStyle={UiGlobalStyles.DropdownItem.container}
            optionTextStyle={UiGlobalStyles.DropdownItem.text}
            cancelStyle={UiGlobalStyles.DropdownItem.container}
            cancelTextStyle={UiGlobalStyles.DropdownItem.text}
            data={CANDIDATE_STATUS}
            supportedOrientateions={['portrait']}
            accessible={true}
            scrollViewAccessibilityLabel={'Scrollable options'}
            cancelButtonAccessibilityLabel={'Cancel Button'}
            onChange={(option) => {
              setFieldValueSelectedCandidateStatus(option);
              setStatusWasPropertyUpdated(true);
            }}
          >
            <View style={UiGlobalStyles.Dropdown.contentContainer}>
              <TextInput
                style={UiGlobalStyles.Dropdown.text}
                editable={false}
                value={fieldValueSelectedCandidateStatus.label}
              />
              <View style={UiGlobalStyles.Dropdown.rightIcon} />
            </View>
          </ModalSelector>
          <Spacer height={UiGlobalDimens.General.separationMargin} />
          <Text style={UiGlobalStyles.Text.label}>Comment</Text>
          <InputField
            inputType='alphanumeric'
            multiline={true}
            initialText={fieldValueComment}
            onChangeText={(val) => {
              setFieldValueComment(val);
              setStatusWasPropertyUpdated(true);
            }}
            returnKeyType={'done'}
          />
          {ReduxStore.getState().ejfRequestData[
            RestApiConstants.RequestUris.LOG_IN_USER
          ].user.accountType === 'recruiter' && (
            <>
              <Spacer height={moderateScale(27, AppDimens.SCALE_FACTOR)} />
              <Text style={UiGlobalStyles.Text.label}>Update resume</Text>
              <Button
                style={[
                  Styles.Widgets.Button.containerGeneral,
                  {
                    width: '100%',
                    marginTop: moderateScale(9, AppDimens.SCALE_FACTOR),
                  },
                ]}
                title={'Select Resume'}
                onPress={async () => {
                  let result = await DocumentPicker.getDocumentAsync({
                    type: ['application/pdf'],
                  });
                  let firstFileJsonObje = result.assets[0];
                  /*
                                            Example:
                                            {
                                                "size": 3028,
                                                "name": "sample.pdf",
                                                "uri": "file:///data/user/0/host.exp.exponent/cache/DocumentPicker/a7ef2142-7871-4beb-a676-84b58af3f1c5.pdf",
                                                "mimeType": "application/pdf"
                                            }
                                            */
                  setFieldValueResumeFileSelectedFileJsonObject(
                    firstFileJsonObje
                  );
                  setStatusWasPropertyUpdated(true);
                }}
              />
              {typeof fieldValueResumeFileSelectedFileJsonObject !==
                'undefined' && (
                <>
                  <Spacer
                    height={UiGlobalDimens.General.mediumSeparationMargin}
                  />
                  <Text style={UiGlobalStyles.Text.fieldMetadataLabel}>
                    {fieldValueResumeFileSelectedFileJsonObject.name}
                  </Text>
                </>
              )}
              <Spacer height={moderateScale(16, AppDimens.SCALE_FACTOR)} />
            </>
          )}

          {statusWasPropertyUpdated && (
            <View style={AppStyles.General.rightAligned}>
              <Button
                style={[
                  Styles.Widgets.Button.containerGeneral,
                  {
                    marginTop: moderateScale(
                      typeof fieldValueResumeFileSelectedFileJsonObject ===
                        'undefined'
                        ? 32
                        : 25,
                      AppDimens.SCALE_FACTOR
                    ),
                    marginBottom: moderateScale(6, AppDimens.SCALE_FACTOR),
                  },
                ]}
                title={'Update candidate'}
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
                  } else if (!/^[A-Za-z]{4,}$/.test(fieldValueFirstName)) {
                    Alert.alert(null, 'First name invalid.', [{ text: 'OK' }], {
                      cancelable: false,
                    });
                  } else if (
                    typeof fieldValueLastName === 'undefined' ||
                    fieldValueLastName === ''
                  ) {
                    Alert.alert(
                      null,
                      'Please add a last name.',
                      [{ text: 'OK' }],
                      { cancelable: false }
                    );
                  } else if (!/^[A-Za-z]{4,}$/.test(fieldValueLastName)) {
                    Alert.alert(null, 'Last name invalid.', [{ text: 'OK' }], {
                      cancelable: false,
                    });
                  } else if (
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
                    Alert.alert(
                      null,
                      'Phone number invalid.',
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
                    Alert.alert(
                      null,
                      'Email address invalid.',
                      [{ text: 'OK' }],
                      { cancelable: false }
                    );
                  } else if (
                    !/^[A-Za-z0-9,.\(\)\[\]\s]{0,}$/.test(fieldValueComment)
                  ) {
                    Alert.alert(
                      null,
                      'Comment contains invalid characters.',
                      [{ text: 'OK' }],
                      { cancelable: false }
                    );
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
                          phoneNumber: fieldValuePhoneNumber,
                          emailAddress: fieldValueEmailAddress,
                          status: fieldValueSelectedCandidateStatus.key,
                          userEmployeeComment: fieldValueComment,
                        },
                        other: {
                          jobId: SCREEN_PARAM_JOB.id,
                        },
                      },
                      uploadFile: fieldValueResumeFileSelectedFileJsonObject,
                    };

                    setConfigShowTransparentCircleLoadingBar(true);

                    EjfApi.makeUpdateCandidateRequestAsync(
                      SCREEN_PARAM_CANDIDATE.id,
                      newCandidate,
                      (success, responseBodyJson, userMessage) => {
                        setConfigShowTransparentCircleLoadingBar(false);

                        if (success) {
                          let baseMesg = 'Candidate updated successfully';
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
                            'Failed to update candidate.',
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
          )}
        </ScrollView>
      )) || (
        <View style={AppStyles.Screen.container}>
          {/* OR the "View Resume" section is selected */}
          <WebView
            originWhitelist={['*']}
            source={{
              uri:
                'docs.google.com/gview?embedded=true&url=' +
                RestApiConstants.BASE_URL +
                '/files/pdf/' +
                SCREEN_PARAM_CANDIDATE.resumeFilePdfId,
            }}
          />
        </View>
      )}

      {typeof SCREEN_PARAM_CANDIDATE !== 'undefined' && (
        <Footer
          data={[
            {
              key: SCREEN_SECTION_LIST_OBJECTS[0].key,
              label: SCREEN_SECTION_LIST_OBJECTS[0].label,
              activeAssetImageName:
                typeof SCREEN_PARAM_CANDIDATE === 'undefined'
                  ? 'icActionAddGray'
                  : 'icActionFolderOpenGray',
              inactiveAssetImageName:
                typeof SCREEN_PARAM_CANDIDATE === 'undefined'
                  ? 'icActionAddBlack'
                  : 'icActionFolderOpenBlack',
              activeTextColor: AppColors.gray,
              inactiveTextColor: AppColors.black,
              isActive:
                selectedListObjectScreenSection.key ===
                SCREEN_SECTION_LIST_OBJECTS[0].key,
              onPress: () => {
                if (
                  selectedListObjectScreenSection.key ===
                  SCREEN_SECTION_LIST_OBJECTS[0].key
                ) {
                  return;
                }

                setSelectedListObjectScreenSection(
                  SCREEN_SECTION_LIST_OBJECTS[0]
                );
              },
            },
            {
              key: SCREEN_SECTION_LIST_OBJECTS[1].key,
              label: SCREEN_SECTION_LIST_OBJECTS[1].label,
              activeAssetImageName: 'icActionDocumentGray',
              inactiveAssetImageName: 'icActionDocumentBlack',
              activeTextColor: AppColors.gray,
              inactiveTextColor: AppColors.black,
              isActive:
                selectedListObjectScreenSection.key ===
                SCREEN_SECTION_LIST_OBJECTS[1].key,
              onPress: () => {
                // It's difficult to use a WebView to view files. The
                // only real solution is to use the Google viewer
                // service, however, it says "No preview available"
                // sometimes.
                const USE_WEBVIEW_FOR_FILE_VIEWING = false;
                if (USE_WEBVIEW_FOR_FILE_VIEWING) {
                  if (
                    selectedListObjectScreenSection.key ===
                    SCREEN_SECTION_LIST_OBJECTS[1].key
                  ) {
                    return;
                  }

                  setSelectedListObjectScreenSection(
                    SCREEN_SECTION_LIST_OBJECTS[1]
                  );
                } else {
                  Linking.openURL(
                    RestApiConstants.BASE_URL +
                      '/files/pdf/' +
                      SCREEN_PARAM_CANDIDATE.resumeFilePdfId
                  );
                }
              },
            },
          ]}
        />
      )}
    </View>
  );
};

export default JobScreenNavCandidateSummaryScreen;
