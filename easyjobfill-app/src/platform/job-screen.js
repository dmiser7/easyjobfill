/**
 * File:
 *     job-screen.js
 */

import * as React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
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
import { moderateScale } from 'react-native-size-matters';
import {
  actions,
  RichEditor,
  RichToolbar,
} from 'react-native-pell-rich-editor';
import ModalSelector from 'react-native-modal-selector';
import { Switch } from 'react-native-switch';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RadioGroup from 'react-native-radio-buttons-group';
import { useSelector } from 'react-redux';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import CurrencyInput from 'react-native-currency-input';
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
import Styles from './job-screen-styles';

const JobScreen = (props) => {
  const JOB_TYPES = Object.freeze([
    { key: 'FULL_TIME', label: 'Full-Time' },
    { key: 'PART_TIME', label: 'Part-Time' },
    { key: 'CONTRACT', label: 'Contract' },
    { key: 'CONTRACT_TO_HIRE', label: 'Contract to Hire' },
    { key: 'TEMPORARY', label: 'Temporary' },
  ]);
  const JOB_WORK_MODELS = Object.freeze([
    { key: 'IN_OFFICE', label: 'On Site' },
    { key: 'REMOTE', label: 'Remote' },
    { key: 'HYBRID', label: 'Hybrid' },
    { key: 'ON_THE_ROAD', label: 'On The Road' },
  ]);
  const JOB_SENIORITY_LEVEL = Object.freeze([
    { key: 'INTERNSHIP', label: 'Internship' },
    { key: 'ENTRY_LEVEL', label: 'Entry Level' },
    { key: 'ASSOCIATE', label: 'Associate' },
    { key: 'MID_SENIOR_LEVEL', label: 'Mid-Senior Level' },
    { key: 'DIRECTOR', label: 'Director' },
    { key: 'EXECUTIVE', label: 'Executive' },
    { key: 'NOT_APPLICABLE', label: 'Not Applicable' },
  ]);
  const JOB_PAY_TYPE = Object.freeze([
    { key: 'PAY_RANGE', label: 'Pay Range' },
    { key: 'EXACT_PAY_AMOUNT', label: 'Exact Pay Amount' },
  ]);
  const JOB_CURRENCY_TYPE = Object.freeze([
    { key: 'USD', label: 'USD', symbol: '$' },
    { key: 'EUR', label: 'EUR', symbol: '€' },
    { key: 'CAD', label: 'CAD', symbol: 'C$' },
  ]);
  const JOB_CURRENCY_SYMBOL = {
    USD: '$',
    EUR: '€',
    CAD: 'C$',
  };
  const JOB_PAY_FREQUENCY = Object.freeze([
    { key: 'ANNUALLY', label: 'Annually' },
    { key: 'MONTHLY', label: 'Monthly' },
    { key: 'WEEKLY', label: 'Weekly' },
    { key: 'DAILY', label: 'Daily' },
    { key: 'HOURLY', label: 'Hourly' },
  ]);
  const JOB_FEE_TYPE = Object.freeze([
    { key: 'PERCENTAGE_OF_SALARY', label: 'Percentage of Salary' },
    { key: 'FLAT_RATE', label: 'Flat Rate' },
  ]);
  const JOB_FORM_TYPE = Object.freeze([
    { key: 'W2', label: 'W2' },
    { key: 'TEN99', label: '1099' },
    { key: 'NONE', label: 'None' },
  ]);
  const JOB_RECRUIT_FROM = Object.freeze([
    { key: 'LOCAL_WITHIN_COMMUTABLE_DISTANCE', label: 'Local Within Commutable Distance' },
    { key: 'REGIONAL', label: 'Regional' },
    { key: 'ANYWHERE_IN_THE_UNITED_STATES', label: 'Nationwide' },
    { key: 'WORLDWIDE', label: 'Worldwide' },
  ]);
  const radioButtonStyle = {
    fontSize: moderateScale(14, AppDimens.SCALE_FACTOR),
  };
  const RADIO_GROUP_BUTTONS_REPOST_PERMISSION_OPTIONS = useMemo(
    () => [
      {
        id: false,
        label: 'No',
        labelStyle: radioButtonStyle,
        value: 'no',
      },
      {
        id: true, // acts as primary key, should be unique and non-empty string
        label: 'Yes',
        labelStyle: radioButtonStyle,
        value: 'yes',
      },
    ],
    []
  );
  const RADIO_GROUP_BUTTONS_FEE_OPTIONS = useMemo(
    () => [
      {
        id: '13', // acts as primary key, should be unique and non-empty string
        label: '13% of salary with a 15-day contingency',
        labelStyle: radioButtonStyle,
        value: '15percent',
      },
      {
        id: '17.5',
        label: '17.5% of salary with a 30-day contingency',
        labelStyle: radioButtonStyle,
        value: '20percent',
      },
      {
        id: '22.5',
        label: '22.5% of salary with a 60-day contingency',
        labelStyle: radioButtonStyle,
        value: '25percent',
      },
      {
        id: '27.5',
        label: '27.5% of salary with a 90-day contingency',
        labelStyle: radioButtonStyle,
        value: '30percent',
      },
      {
        id: 'alternateTerms',
        label: 'Alternate Terms Request',
        labelStyle: radioButtonStyle,
        value: 'alternateTerms',
      },
    ],
    []
  );
  const locationRef = useRef();
  const reduxStoreAppStateState = useSelector((state) => state.appState);
  const SCREEN_PARAM_JOB = props.route.params.job;
  let screenSection1Title;
  if (
    ReduxStore.getState().ejfRequestData[
      RestApiConstants.RequestUris.LOG_IN_USER
    ].user.accountType === 'recruiter'
  ) {
    screenSection1Title = 'Summary';
  } else {
    screenSection1Title =
      typeof SCREEN_PARAM_JOB === 'undefined' ? 'Add' : 'Update';
  }
  const SCREEN_SECTION_LIST_OBJECTS = [
    { key: screenSection1Title.toLowerCase(), label: screenSection1Title },
    { key: 'candidates', label: 'Candidates' },
  ];
  const [configShowSettingsDialog, setConfigShowSettingsDialog] =
    useState(false);
  const [
    configShowTransparentCircleLoadingBar,
    setConfigShowTransparentCircleLoadingBar,
  ] = useState(false);
  const [statusIsKeyboardShown, setStatusIsKeyboardShown] = useState(false);
  const [stateCursorPosition, setStateCursorPosition] = useState(0);
  const [statusWasFieldEdited, setStatusWasFieldEdited] = useState(false);
  const [statusCurrentJobAction, setStatusCurrentJobAction] = useState();
  const fieldRefDescription = useRef(null);
  const [fieldValueTitle, setFieldValueTitle] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined' ? undefined : SCREEN_PARAM_JOB.title
  );
  const [fieldValueClientName, setFieldValueClientName] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined'
      ? undefined
      : SCREEN_PARAM_JOB.clientName
  );
  const [fieldValueClientNameVisibility, setFieldValueClientNameVisibility] =
    useState(
      typeof SCREEN_PARAM_JOB === 'undefined'
        ? false
        : SCREEN_PARAM_JOB.clientNameVisibility
    );
  const [fieldValueDescriptionHtml, setFieldValueDescriptionHtml] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined'
      ? undefined
      : SCREEN_PARAM_JOB.descriptionHtml
  );
  const [fieldValueSelectedJobType, setFieldValueSelectedJobType] = useState(
    () => {
      if (typeof SCREEN_PARAM_JOB === 'undefined') {
        return JOB_TYPES[0];
      } else {
        for (const jobType of JOB_TYPES) {
          if (
            jobType.key.toLowerCase().replaceAll('_', '') ===
            SCREEN_PARAM_JOB.type.toLowerCase()
          ) {
            return jobType;
          }
        }
        return JOB_TYPES[0];
      }
    }
  );
  const [fieldValueAverageHoursPerWeek, setFieldValueAverageHoursPerWeek] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined'
      ? undefined
      : SCREEN_PARAM_JOB.averageHoursPerWeek
  );
  const [fieldValueOvertimePay, setFieldValueOvertimePay] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined'
      ? false
      : SCREEN_PARAM_JOB.overtimePay
  );
  const [fieldValueNumberOfOpenPositions, setFieldValueNumberOfOpenPositions] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined'
      ? 1
      : SCREEN_PARAM_JOB.numberOfOpenPositions
  );
  const [fieldValueBenefits, setFieldValueBenefits] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined'
      ? false
      : SCREEN_PARAM_JOB.benefits
  );
  const [fieldValueFormType, setFieldValueFormType] = useState(
    () => {
      if (typeof SCREEN_PARAM_JOB === 'undefined') {
        return JOB_FORM_TYPE[0];
      } else {
        for (const formType of JOB_FORM_TYPE) {
          if (
            formType.key.toLowerCase().replaceAll('_', '') ===
            SCREEN_PARAM_JOB.formType.toLowerCase()
          ) {
            return formType;
          }
        }
        return JOB_FORM_TYPE[0];
      }
    }
  );
  const [fieldValueRelocationExpense, setFieldValueRelocationExpense] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined'
      ? undefined
      : SCREEN_PARAM_JOB.relocationExpense
  );
  const [fieldValueSponsorship, setFieldValueSponsorship] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined'
      ? false
      : SCREEN_PARAM_JOB.sponsorship
  );
  const [fieldValueTravelRequired, setFieldValueTravelRequired] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined'
      ? false
      : SCREEN_PARAM_JOB.travelRequired
  );
  const [fieldValueContractDuration, setFieldValueContractDuration] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined' ? '' : SCREEN_PARAM_JOB.contractDuration
  );
  const [
    fieldValueExperienceRequirements,
    setFieldValueExperienceRequirements,
  ] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined'
      ? ''
      : SCREEN_PARAM_JOB.experienceRequirements
  );
  const [fieldValueSelectedPayType, setFieldValueSelectedPayType] = useState(
    () => {
      if (typeof SCREEN_PARAM_JOB === 'undefined') {
        return JOB_PAY_TYPE[0];
      } else {
        for (const jobPayType of JOB_PAY_TYPE) {
          if (
            jobPayType.key.toLowerCase().replaceAll('_', '') ===
            SCREEN_PARAM_JOB.payType.toLowerCase()
          ) {
            return jobPayType;
          }
        }
        return JOB_PAY_TYPE[0];
      }
    }
  );
  const [fieldValueExactPay, setFieldValueExactPay] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined' ? 0 : SCREEN_PARAM_JOB.exactPay
  );
  const [fieldValueMinimumPay, setFieldValueMinimumPay] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined' ? 0 : SCREEN_PARAM_JOB.minimumPay
  );
  const [fieldValueMaximumPay, setFieldValueMaximumPay] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined' ? 0 : SCREEN_PARAM_JOB.maximumPay
  );
  const [fieldValueSelectedCurrencyType, setFieldValueSelectedCurrencyType] =
    useState(() => {
      if (typeof SCREEN_PARAM_JOB === 'undefined') {
        return JOB_CURRENCY_TYPE[0];
      } else {
        for (const jobCurrencyType of JOB_CURRENCY_TYPE) {
          if (
            jobCurrencyType.key.toLowerCase().replaceAll('_', '') ===
            SCREEN_PARAM_JOB.currencyType.toLowerCase()
          ) {
            return jobCurrencyType;
          }
        }
      }
      return JOB_CURRENCY_TYPE[0];
    });
  const [fieldValueSelectedPayFrequency, setFieldValueSelectedPayFrequency] =
    useState(() => {
      if (typeof SCREEN_PARAM_JOB === 'undefined') {
        return JOB_PAY_FREQUENCY[0];
      } else {
        for (const jobPayFrequency of JOB_PAY_FREQUENCY) {
          if (
            jobPayFrequency.key.toLowerCase().replaceAll('_', '') ===
            SCREEN_PARAM_JOB.payFrequency.toLowerCase()
          ) {
            return jobPayFrequency;
          }
        }
      }
      return JOB_PAY_FREQUENCY[0];
    });
  const [fieldValueSelectedWorkModel, setFieldValueSelectedWorkModel] =
    useState(() => {
      if (typeof SCREEN_PARAM_JOB === 'undefined') {
        return JOB_WORK_MODELS[0];
      } else {
        for (const jobWorkModel of JOB_WORK_MODELS) {
          if (
            jobWorkModel.key.toLowerCase().replaceAll('_', '') ===
            SCREEN_PARAM_JOB.workModel.toLowerCase()
          ) {
            return jobWorkModel;
          }
        }
      }
      return JOB_WORK_MODELS[0];
    });
  const [
    fieldValueSelectedSeniorityLevel,
    setFieldValueSelectedSeniorityLevel,
  ] = useState(() => {
    if (typeof SCREEN_PARAM_JOB === 'undefined') {
      return JOB_SENIORITY_LEVEL[0];
    } else {
      for (const jobSeniorityLevel of JOB_SENIORITY_LEVEL) {
        if (
          jobSeniorityLevel.key.toLowerCase() ===
          SCREEN_PARAM_JOB.seniorityLevel.toLowerCase()
        ) {
          return jobSeniorityLevel;
        }
      }
    }
    return JOB_SENIORITY_LEVEL[0];
  });
  const [fieldValueMinimumDaysInOffice, setFieldValueMinimumDaysInOffice] =
    useState(
      typeof SCREEN_PARAM_JOB === 'undefined'
        ? undefined
        : SCREEN_PARAM_JOB.numMinimumDaysInOffice
    );
  const [fieldValueLocation, setFieldValueLocation] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined'
      ? undefined
      : SCREEN_PARAM_JOB.location
  );
  const [fieldValueRecruitFrom, setFieldValueRecruitFrom] = useState(
    () => {
      if (typeof SCREEN_PARAM_JOB === 'undefined') {
        return JOB_RECRUIT_FROM[0];
      } else {
        for (const recruitFrom of JOB_RECRUIT_FROM) {
          if (
            recruitFrom.key.toLowerCase().replaceAll('_', '') ===
            SCREEN_PARAM_JOB.recruitFrom.toLowerCase()
          ) {
            return recruitFrom;
          }
        }
        return JOB_RECRUIT_FROM[0];
      }
    }
  );
  const [fieldValueSelectedFeeType, setFieldValueSelectedFeeType] = useState(
    () => {
      if (typeof SCREEN_PARAM_JOB === 'undefined') {
        return JOB_FEE_TYPE[0];
      } else {
        for (const jobFeeType of JOB_FEE_TYPE) {
          if (
            jobFeeType.key.toLowerCase().replaceAll('_', '') ===
            SCREEN_PARAM_JOB.feeType.toLowerCase()
          ) {
            return jobFeeType;
          }
        }
      }
      return JOB_FEE_TYPE[0];
    }
  );
  const [fieldValueFeeAmount, setFieldValueFeeAmount] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined' ? 0 : SCREEN_PARAM_JOB.feeFlatRate
  );
  const [
    selectedRadioGroupButtonFeePercentage,
    setSelectedRadioGroupButtonFeePercentage,
  ] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined'
      ? undefined
      : SCREEN_PARAM_JOB.feePercentage
  );
  const [fieldValueAlternateTermsRequest, setFieldValueAlternateTermsRequest] =
    useState(
      typeof SCREEN_PARAM_JOB === 'undefined' ||
        SCREEN_PARAM_JOB.alternateTerms === null
        ? '(Please contact support for alternate terms. They will be displayed here once approved.)'
        : SCREEN_PARAM_JOB.alternateTerms
    );
  const [fieldValueClientSpecifiedTerms, setFieldValueClientSpecifiedTerms] =
    useState(
      typeof SCREEN_PARAM_JOB === 'undefined' ||
        SCREEN_PARAM_JOB.clientSpecifiedTerms === null
        ? null
        : SCREEN_PARAM_JOB.clientSpecifiedTerms
    );
  const [
    fieldValueRadioGroupPermissionAllowRecruitersToRepost,
    setFieldValueRadioGroupPermissionAllowRecruitersToRepost,
  ] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined'
      ? false
      : SCREEN_PARAM_JOB.permissionAllowRecruitersToRepost
  );
  const [finalFeePercentage, setFinalFeePercentage] = useState();

  const [selectedListObjectJobsStatus, setSelectedListObjectScreenSection] =
    useState(SCREEN_SECTION_LIST_OBJECTS[0]);

  const [finalSalary, setFinalSalary] = useState('');
  
  const [fieldValueAdditionalCompensation, setFieldValueAdditionalCompensation] = useState(
    typeof SCREEN_PARAM_JOB === 'undefined'
      ? undefined
      : SCREEN_PARAM_JOB.additionalPay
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

    if (typeof SCREEN_PARAM_JOB !== 'undefined') {
      if (SCREEN_PARAM_JOB.feePercentage === 'alternateTerms') {
        setFinalFeePercentage(
          'Alternate Terms:\n' + SCREEN_PARAM_JOB.alternateTerms
        );
      } else if (SCREEN_PARAM_JOB.clientSpecifiedTerms) {
        setFinalFeePercentage(
          'easyJOBFILL fee is 50% of the following' +
            '\nClient Fee: ' +
            (SCREEN_PARAM_JOB.feeType === 'percentage_of_salary'
              ? SCREEN_PARAM_JOB.feePercentage + '%'
              : SCREEN_PARAM_JOB?.currencyType?.label +
                SCREEN_PARAM_JOB.feeFlatRate) +
            '\nTerms:\n' +
            SCREEN_PARAM_JOB.clientSpecifiedTerms
        );
      } else {
        setFinalFeePercentage(SCREEN_PARAM_JOB.feePercentage);
      }
      let finalSalary = '';
      if (SCREEN_PARAM_JOB.payType === JOB_PAY_TYPE[0].key.toLocaleLowerCase())
        finalSalary =
          JOB_CURRENCY_SYMBOL[SCREEN_PARAM_JOB.currencyType.toUpperCase()] +
          SCREEN_PARAM_JOB.minimumPay +
          '~' +
          SCREEN_PARAM_JOB.maximumPay;
      else
        finalSalary =
          JOB_CURRENCY_SYMBOL[SCREEN_PARAM_JOB?.currencyType?.toUpperCase()] ||
          '$' + SCREEN_PARAM_JOB?.exactPay;
      finalSalary +=
        ' / ' +
        StringUtils.convertCamelCaseToSentenceTextCase(
          SCREEN_PARAM_JOB?.payFrequency
        );
      setFinalSalary(finalSalary);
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
          if (
            ReduxStore.getState().ejfRequestData[
              RestApiConstants.RequestUris.LOG_IN_USER
            ].user.accountType === 'employee'
          ) {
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
          } else {
            props.navigation.goBack(null);
          }
          //} else {
          //    props.navigation.goBack(null);
          //}
        }
        return true;
      }
    );
    locationRef.current?.setAddressText(SCREEN_PARAM_JOB?.location || '');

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
            if (selectedListObjectJobsStatus.key === 'inReview' && new Date().getDate() != createdAtDate.getDate()) {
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
            props.navigation.navigate('JobScreenNavCandidateSummary', {
              job: SCREEN_PARAM_JOB,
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
                    listItemObject.id === SCREEN_PARAM_JOB.candidates[SCREEN_PARAM_JOB.candidates.length - 1].id && (
                        <View style={UiGlobalStyles.List.itemSeparator} />
                    )
                */}
      </View>
    );
  };

  return (
    <View style={AppStyles.Screen.container}>
      <Header
        {...props}
        title={
          typeof SCREEN_PARAM_JOB === 'undefined'
            ? 'Add Job'
            : SCREEN_PARAM_JOB.title
        }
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
        <TransparentCircleLoadingBar
          title={
            statusCurrentJobAction.charAt(0).toUpperCase() +
            statusCurrentJobAction.slice(1) +
            ' job...'
          }
        />
      )}
      {(selectedListObjectJobsStatus.key ===
        SCREEN_SECTION_LIST_OBJECTS[0].key && (
        <ScrollView
          automaticallyAdjustKeyboardInsets={true}
          keyboardShouldPersistTaps={'handled'}
          contentContainerStyle={AppStyles.Screen.padding}
        >
          <Spacer
            height={
              typeof SCREEN_PARAM_JOB === 'undefined'
                ? UiGlobalDimens.InputField.Parent.Container
                    .firstWidgetMarginTop
                : 0
            }
          />
          {(ReduxStore.getState().ejfRequestData[
            RestApiConstants.RequestUris.LOG_IN_USER
          ].user.accountType === 'recruiter' && (
            <>
              <Text style={UiGlobalStyles.Text.label}>Title</Text>
              <Text style={UiGlobalStyles.Text.value}>{fieldValueTitle}</Text>
              <Spacer height={UiGlobalDimens.General.large2SeparationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Company</Text>
              <Text style={UiGlobalStyles.Text.value}>
                {SCREEN_PARAM_JOB.company.name +
                  '\nContact: ' +
                  SCREEN_PARAM_JOB.creatorUser.firstName +
                  ' ' +
                  SCREEN_PARAM_JOB.creatorUser.lastName +
                  ' (' +
                  SCREEN_PARAM_JOB.creatorUser.emailAddress +
                  ')'}
              </Text>
              {(SCREEN_PARAM_JOB.clientName != null && !SCREEN_PARAM_JOB.clientNameVisibility) && (
                <>
                  <Spacer
                    height={UiGlobalDimens.General.large2SeparationMargin}
                  />
                  <Text style={UiGlobalStyles.Text.label}>
                    Search Firm Client
                  </Text>
                  <Text style={UiGlobalStyles.Text.value}>
                    {SCREEN_PARAM_JOB.clientName}
                  </Text>
                </>
              )}
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Description</Text>
              <Spacer height={UiGlobalDimens.General.large2SeparationMargin} />
              <ScrollView>
                <RichEditor
                  ref={fieldRefDescription}
                  editorStyle={Styles.Widgets.HtmlTextToolbar.container}
                  disabled={true}
                  initialHeight={moderateScale(160, AppDimens.SCALE_FACTOR)}
                  initialContentHTML={fieldValueDescriptionHtml}
                />
              </ScrollView>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Job type</Text>
              <Text style={UiGlobalStyles.Text.value}>
                {fieldValueSelectedJobType.label}
              </Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Average Hours Per Week</Text>
              <Text style={UiGlobalStyles.Text.value}>{fieldValueAverageHoursPerWeek}</Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Overtime Pay</Text>
              <Text style={UiGlobalStyles.Text.value}>{fieldValueOvertimePay ? "Yes": "No"}</Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Number of Open Positions</Text>
              <Text style={UiGlobalStyles.Text.value}>{fieldValueNumberOfOpenPositions}</Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Benefits</Text>
              <Text style={UiGlobalStyles.Text.value}>{fieldValueBenefits ? "Yes": "No"}</Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Form Type</Text>
              <Text style={UiGlobalStyles.Text.value}>{fieldValueFormType.label}</Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Relocation Expense</Text>
              <Text style={UiGlobalStyles.Text.value}>{fieldValueRelocationExpense}</Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Sponsorship</Text>
              <Text style={UiGlobalStyles.Text.value}>{fieldValueSponsorship ? 'Yes' : 'No'}</Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Travel Required</Text>
              <Text style={UiGlobalStyles.Text.value}>{fieldValueTravelRequired ? 'Yes' : 'No'}</Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>
                Experience requirements
              </Text>
              <Text style={UiGlobalStyles.Text.value}>
                {fieldValueExperienceRequirements}
              </Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Work model</Text>
              <Text style={UiGlobalStyles.Text.value}>
                {fieldValueSelectedWorkModel.label}
              </Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Seniority Level</Text>
              <Text style={UiGlobalStyles.Text.value}>
                {fieldValueSelectedSeniorityLevel.label}
              </Text>
              {fieldValueSelectedWorkModel.key === JOB_WORK_MODELS[2].key && (
                <>
                  <Spacer height={UiGlobalDimens.General.separationMargin} />
                  <Text style={UiGlobalStyles.Text.label}>
                    Minimum days in office
                  </Text>
                  <Text style={UiGlobalStyles.Text.value}>
                    {fieldValueMinimumDaysInOffice}
                  </Text>
                </>
              )}
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Salary</Text>
              <Text style={UiGlobalStyles.Text.value}>{finalSalary}</Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              {fieldValueAdditionalCompensation && (
                <>
                  <Text style={UiGlobalStyles.Text.label}>Additional Compensation</Text>
                  <Text style={UiGlobalStyles.Text.value}>{fieldValueAdditionalCompensation}</Text>
                  <Spacer height={UiGlobalDimens.General.separationMargin} />
                </>
              )}
              <Text style={UiGlobalStyles.Text.label}>Location</Text>
              <Text style={UiGlobalStyles.Text.value}>
                {fieldValueLocation === null ? 'N/A' : fieldValueLocation}
              </Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Recruit From</Text>
              <Text style={UiGlobalStyles.Text.value}>{fieldValueRecruitFrom.label}</Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Recruiters Allowed to Repost on Job Boards</Text>
              <Text style={UiGlobalStyles.Text.value}>
                {fieldValueRadioGroupPermissionAllowRecruitersToRepost === true ? 'Yes' : 'No'}
              </Text>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Fee option</Text>
              {typeof finalFeePercentage !== 'undefined' && (
                <Text style={UiGlobalStyles.Text.value}>
                  {finalFeePercentage}
                </Text>
              )}
            </>
          )) || (
            <>
              <Text style={UiGlobalStyles.Text.label}>Title</Text>
              <InputField
                inputType='alphanumeric'
                initialText={fieldValueTitle}
                onChangeText={(val) => {
                  setFieldValueTitle(val.trim());
                  setStatusWasFieldEdited(true);
                }}
                returnKeyType={'done'}
              />
              {ReduxStore.getState().ejfRequestData[
                RestApiConstants.RequestUris.LOG_IN_USER
              ].user.accountType === 'searchFirm' && (
                <>
                  <Spacer height={UiGlobalDimens.General.separationMargin} />
                  <Text style={UiGlobalStyles.Text.label}>Client name</Text>
                  <InputField
                    inputType='alphanumeric'
                    initialText={fieldValueClientName}
                    onChangeText={(val) => {
                      setFieldValueClientName(val.trim());
                      setStatusWasFieldEdited(true);
                    }}
                    returnKeyType={'done'}
                  />
                  <Spacer height={UiGlobalDimens.General.separationMargin} />
                  <Switch
                    activeText=''
                    inActiveText=''
                    ios_backgroundColor='#3e3e3e'
                    onValueChange={() =>
                      setFieldValueClientNameVisibility(
                        !fieldValueClientNameVisibility
                      )
                    }
                    value={fieldValueClientNameVisibility}
                  />
                  <Text>
                    {!fieldValueClientNameVisibility
                      ? 'Check to hide client from recruiters (not recommended as knowing the client helps when sourcing)'
                      : 'Client hidden, uncheck to make visible to recruiters(recommended)'}
                  </Text>
                </>
              )}
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Description</Text>
              <RichToolbar
                style={Styles.Widgets.HtmlTextToolbar.container}
                editor={fieldRefDescription}
                iconTint={'black'}
                selectedIconTint={'purple'}
                disabledIconTint={'black'}
                iconSize={moderateScale(22, AppDimens.SCALE_FACTOR)}
                actions={[
                  actions.setBold,
                  actions.setItalic,
                  actions.insertBulletsList,
                ]}
              />
              <ScrollView>
                <RichEditor
                  ref={fieldRefDescription}
                  editorStyle={Styles.Widgets.HtmlTextToolbar.container}
                  initialHeight={moderateScale(160, AppDimens.SCALE_FACTOR)}
                  initialContentHTML={fieldValueDescriptionHtml}
                  editorInitializedCallback={() => {}}
                  onChange={(descriptionHtmlText) => {
                    setFieldValueDescriptionHtml(descriptionHtmlText);
                  }}
                />
              </ScrollView>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Job type</Text>
              <ModalSelector
                style={UiGlobalStyles.Dropdown.container}
                sectionStyle={UiGlobalStyles.DropdownItem.container}
                sectionTextStyle={UiGlobalStyles.DropdownItem.text}
                optionStyle={UiGlobalStyles.DropdownItem.container}
                optionTextStyle={UiGlobalStyles.DropdownItem.text}
                cancelStyle={UiGlobalStyles.DropdownItem.container}
                cancelTextStyle={UiGlobalStyles.DropdownItem.text}
                data={JOB_TYPES}
                supportedOrientations={['portrait']}
                accessible={true}
                scrollViewAccessibilityLabel={'Scrollable options'}
                cancelButtonAccessibilityLabel={'Cancel Button'}
                onChange={(option) => {
                  setFieldValueSelectedJobType(option);
                }}
              >
                <View style={UiGlobalStyles.Dropdown.contentContainer}>
                  <TextInput
                    style={UiGlobalStyles.Dropdown.text}
                    editable={false}
                    value={fieldValueSelectedJobType.label}
                  />
                  <View style={UiGlobalStyles.Dropdown.rightIcon} />
                </View>
              </ModalSelector>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              {(fieldValueSelectedJobType.key === JOB_TYPES[2].key ||
                fieldValueSelectedJobType.key === JOB_TYPES[3].key ||
                fieldValueSelectedJobType.key === JOB_TYPES[4].key) && (
                <>
                  <Text style={UiGlobalStyles.Text.label}>
                    Contract Duration
                  </Text>
                  <InputField
                    inputType='alphanumeric'
                    initialText={fieldValueContractDuration}
                    onChangeText={(val) => {
                      setFieldValueContractDuration(val);
                      setStatusWasFieldEdited(true);
                    }}
                    returnKeyType={'done'}
                  />
                  <Spacer height={UiGlobalDimens.General.separationMargin} />
                </>
              )}
              <Text style={UiGlobalStyles.Text.label}>
                Average Hours Per Week
              </Text>
              <InputField
                inputType='alphanumeric'
                initialText={fieldValueAverageHoursPerWeek}
                onChangeText={(val) => {
                  setFieldValueAverageHoursPerWeek(val);
                  setStatusWasFieldEdited(true);
                }}
                returnKeyType={'done'}
              />
              <Spacer height={UiGlobalDimens.General.separationMargin} />

              <Text style={UiGlobalStyles.Text.label}>
                Overtime Pay?
              </Text>
              <Spacer height={moderateScale(6, AppDimens.SCALE_FACTOR)} />
              <RadioGroup
                layout='row'
                radioButtons={RADIO_GROUP_BUTTONS_REPOST_PERMISSION_OPTIONS}
                onPress={(value) => {
                  setFieldValueOvertimePay(
                    value
                  );
                }}
                selectedId={
                  fieldValueOvertimePay
                }
              />
              <Spacer height={moderateScale(14, AppDimens.SCALE_FACTOR)} />

              <Text style={UiGlobalStyles.Text.label}>
                Number of Open Positions
              </Text>
              <InputField
                inputType='numeric'
                keyboardType='numeric'
                initialText={fieldValueNumberOfOpenPositions}
                onChangeText={(val) => {
                  let valFrmtd = val.replace(/[^0-9]/g, '');
                  setFieldValueNumberOfOpenPositions(valFrmtd);
                  setStatusWasFieldEdited(true);
                }}
                returnKeyType={'done'}
              />
              <Spacer height={UiGlobalDimens.General.separationMargin} />

              <Text style={UiGlobalStyles.Text.label}>
                Benefits?
              </Text>
              <Spacer height={moderateScale(6, AppDimens.SCALE_FACTOR)} />
              <RadioGroup
                layout='row'
                radioButtons={RADIO_GROUP_BUTTONS_REPOST_PERMISSION_OPTIONS}
                onPress={(value) => {
                  setFieldValueBenefits(
                    value
                  );
                }}
                selectedId={
                  fieldValueBenefits
                }
              />
              <Spacer height={moderateScale(14, AppDimens.SCALE_FACTOR)} />

              <Text style={UiGlobalStyles.Text.label}>Form Type</Text>
              <ModalSelector
                style={UiGlobalStyles.Dropdown.container}
                sectionStyle={UiGlobalStyles.DropdownItem.container}
                sectionTextStyle={UiGlobalStyles.DropdownItem.text}
                optionStyle={UiGlobalStyles.DropdownItem.container}
                optionTextStyle={UiGlobalStyles.DropdownItem.text}
                cancelStyle={UiGlobalStyles.DropdownItem.container}
                cancelTextStyle={UiGlobalStyles.DropdownItem.text}
                data={JOB_FORM_TYPE}
                supportedOrientations={['portrait']}
                accessible={true}
                scrollViewAccessibilityLabel={'Scrollable options'}
                cancelButtonAccessibilityLabel={'Cancel Button'}
                onChange={(option) => {
                  setFieldValueFormType(option);
                }}
              >
                <View style={UiGlobalStyles.Dropdown.contentContainer}>
                  <TextInput
                    style={UiGlobalStyles.Dropdown.text}
                    editable={false}
                    value={fieldValueFormType.label}
                  />
                  <View style={UiGlobalStyles.Dropdown.rightIcon} />
                </View>
              </ModalSelector>
              <Spacer height={UiGlobalDimens.General.separationMargin} />

              <Text style={UiGlobalStyles.Text.label}>
                Relocation Expense
              </Text>
              <InputField
                inputType='alphanumeric'
                initialText={fieldValueRelocationExpense}
                onChangeText={(val) => {
                  setFieldValueRelocationExpense(val);
                  setStatusWasFieldEdited(true);
                }}
                returnKeyType={'done'}
              />
              <Spacer height={UiGlobalDimens.General.separationMargin} />

              <Text style={UiGlobalStyles.Text.label}>
                Sponsorship?
              </Text>
              <Spacer height={moderateScale(6, AppDimens.SCALE_FACTOR)} />
              <RadioGroup
                layout='row'
                radioButtons={RADIO_GROUP_BUTTONS_REPOST_PERMISSION_OPTIONS}
                onPress={(value) => {
                  setFieldValueSponsorship(
                    value
                  );
                }}
                selectedId={
                  fieldValueSponsorship
                }
              />
              <Spacer height={moderateScale(14, AppDimens.SCALE_FACTOR)} />
              
              <Text style={UiGlobalStyles.Text.label}>
                Travel Required?
              </Text>
              <Spacer height={moderateScale(6, AppDimens.SCALE_FACTOR)} />
              <RadioGroup
                layout='row'
                radioButtons={RADIO_GROUP_BUTTONS_REPOST_PERMISSION_OPTIONS}
                onPress={(value) => {
                  setFieldValueTravelRequired(
                    value
                  );
                }}
                selectedId={
                  fieldValueTravelRequired
                }
              />
              <Spacer height={moderateScale(14, AppDimens.SCALE_FACTOR)} />

              <Text style={UiGlobalStyles.Text.label}>
                Experience requirements (years)
              </Text>
              <InputField
                inputType='alphanumeric'
                initialText={fieldValueExperienceRequirements}
                onChangeText={(val) => {
                  setFieldValueExperienceRequirements(val);
                  setStatusWasFieldEdited(true);
                }}
                returnKeyType={'done'}
              />
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Work model</Text>
              <ModalSelector
                style={UiGlobalStyles.Dropdown.container}
                sectionStyle={UiGlobalStyles.DropdownItem.container}
                sectionTextStyle={UiGlobalStyles.DropdownItem.text}
                optionStyle={UiGlobalStyles.DropdownItem.container}
                optionTextStyle={UiGlobalStyles.DropdownItem.text}
                cancelStyle={UiGlobalStyles.DropdownItem.container}
                cancelTextStyle={UiGlobalStyles.DropdownItem.text}
                data={JOB_WORK_MODELS}
                supportedOrientations={['portrait']}
                accessible={true}
                scrollViewAccessibilityLabel={'Scrollable options'}
                cancelButtonAccessibilityLabel={'Cancel Button'}
                onChange={(option) => {
                  setFieldValueSelectedWorkModel(option);
                }}
              >
                <View style={UiGlobalStyles.Dropdown.contentContainer}>
                  <TextInput
                    style={UiGlobalStyles.Dropdown.text}
                    editable={false}
                    value={fieldValueSelectedWorkModel.label}
                  />
                  <View style={UiGlobalStyles.Dropdown.rightIcon} />
                </View>
              </ModalSelector>
              {fieldValueSelectedWorkModel.key === JOB_WORK_MODELS[2].key && (
                <>
                  <Spacer height={UiGlobalDimens.General.separationMargin} />
                  <Text style={UiGlobalStyles.Text.label}>
                    Minimum days in office
                  </Text>
                  <InputField
                    inputType='numeric'
                    keyboardType='numeric'
                    initialText={fieldValueMinimumDaysInOffice}
                    onChangeText={(val) => {
                      let valFrmtd = val.replace(/[^0-9]/g, '');
                      setFieldValueMinimumDaysInOffice(valFrmtd);
                      setStatusWasFieldEdited(true);
                    }}
                    returnKeyType={'done'}
                  />
                </>
              )}
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Pay Type</Text>
              <ModalSelector
                style={UiGlobalStyles.Dropdown.container}
                sectionStyle={UiGlobalStyles.DropdownItem.container}
                sectionTextStyle={UiGlobalStyles.DropdownItem.text}
                optionStyle={UiGlobalStyles.DropdownItem.container}
                optionTextStyle={UiGlobalStyles.DropdownItem.text}
                cancelStyle={UiGlobalStyles.DropdownItem.container}
                cancelTextStyle={UiGlobalStyles.DropdownItem.text}
                data={JOB_PAY_TYPE}
                supportedOrientations={['portrait']}
                accessible={true}
                scrollViewAccessibilityLabel={'Scrollable options'}
                cancelButtonAccessibilityLabel={'Cancel Button'}
                onChange={(option) => {
                  setFieldValueSelectedPayType(option);
                }}
              >
                <View style={UiGlobalStyles.Dropdown.contentContainer}>
                  <TextInput
                    style={UiGlobalStyles.Dropdown.text}
                    editable={false}
                    value={fieldValueSelectedPayType.label}
                  />
                  <View style={UiGlobalStyles.Dropdown.rightIcon} />
                </View>
              </ModalSelector>
              {fieldValueSelectedPayType.key === JOB_PAY_TYPE[0].key ? (
                <>
                  <Spacer height={UiGlobalDimens.General.separationMargin} />
                  <Text style={UiGlobalStyles.Text.label}>Minimum Pay</Text>
                  <CurrencyInput
                    style={UiGlobalStyles.Dropdown.text}
                    prefix={
                      JOB_CURRENCY_SYMBOL[fieldValueSelectedCurrencyType.key]
                    }
                    delimiter=','
                    separator='.'
                    precision={2}
                    minValue={0}
                    value={fieldValueMinimumPay}
                    onChangeValue={(val) => {
                      setFieldValueMinimumPay(val);
                      setStatusWasFieldEdited(true);
                    }}
                    returnKeyType={'done'}
                  />
                  <Spacer height={UiGlobalDimens.General.separationMargin} />
                  <Text style={UiGlobalStyles.Text.label}>Maximum Pay</Text>
                  <CurrencyInput
                    style={UiGlobalStyles.Dropdown.text}
                    prefix={
                      JOB_CURRENCY_SYMBOL[fieldValueSelectedCurrencyType.key]
                    }
                    delimiter=','
                    separator='.'
                    precision={2}
                    minValue={0}
                    value={fieldValueMaximumPay}
                    onChangeValue={(val) => {
                      setFieldValueMaximumPay(val);
                      setStatusWasFieldEdited(true);
                    }}
                    returnKeyType={'done'}
                  />
                </>
              ) : (
                <>
                  <Spacer height={UiGlobalDimens.General.separationMargin} />
                  <Text style={UiGlobalStyles.Text.label}>Exact Pay</Text>
                  <CurrencyInput
                    style={UiGlobalStyles.Dropdown.text}
                    prefix={
                      JOB_CURRENCY_SYMBOL[fieldValueSelectedCurrencyType.key]
                    }
                    delimiter=','
                    separator='.'
                    precision={2}
                    minValue={0}
                    value={fieldValueExactPay}
                    onChangeValue={(val) => {
                      setFieldValueExactPay(val);
                      setStatusWasFieldEdited(true);
                    }}
                    returnKeyType={'done'}
                  />
                </>
              )}
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Currency Type</Text>
              <ModalSelector
                style={UiGlobalStyles.Dropdown.container}
                sectionStyle={UiGlobalStyles.DropdownItem.container}
                sectionTextStyle={UiGlobalStyles.DropdownItem.text}
                optionStyle={UiGlobalStyles.DropdownItem.container}
                optionTextStyle={UiGlobalStyles.DropdownItem.text}
                cancelStyle={UiGlobalStyles.DropdownItem.container}
                cancelTextStyle={UiGlobalStyles.DropdownItem.text}
                data={JOB_CURRENCY_TYPE}
                supportedOrientations={['portrait']}
                accessible={true}
                scrollViewAccessibilityLabel={'Scrollable options'}
                cancelButtonAccessibilityLabel={'Cancel Button'}
                onChange={(option) => {
                  setFieldValueSelectedCurrencyType(option);
                }}
              >
                <View style={UiGlobalStyles.Dropdown.contentContainer}>
                  <TextInput
                    style={UiGlobalStyles.Dropdown.text}
                    editable={false}
                    value={fieldValueSelectedCurrencyType.label}
                  />
                  <View style={UiGlobalStyles.Dropdown.rightIcon} />
                </View>
              </ModalSelector>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Pay Frequency</Text>
              <ModalSelector
                style={UiGlobalStyles.Dropdown.container}
                sectionStyle={UiGlobalStyles.DropdownItem.container}
                sectionTextStyle={UiGlobalStyles.DropdownItem.text}
                optionStyle={UiGlobalStyles.DropdownItem.container}
                optionTextStyle={UiGlobalStyles.DropdownItem.text}
                cancelStyle={UiGlobalStyles.DropdownItem.container}
                cancelTextStyle={UiGlobalStyles.DropdownItem.text}
                data={JOB_PAY_FREQUENCY}
                supportedOrientations={['portrait']}
                accessible={true}
                scrollViewAccessibilityLabel={'Scrollable options'}
                cancelButtonAccessibilityLabel={'Cancel Button'}
                onChange={(option) => {
                  setFieldValueSelectedPayFrequency(option);
                }}
              >
                <View style={UiGlobalStyles.Dropdown.contentContainer}>
                  <TextInput
                    style={UiGlobalStyles.Dropdown.text}
                    editable={false}
                    value={fieldValueSelectedPayFrequency.label}
                  />
                  <View style={UiGlobalStyles.Dropdown.rightIcon} />
                </View>
              </ModalSelector>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>
                Additional Compensation
              </Text>
              <InputField
                inputType='alphanumeric'
                initialText={fieldValueAdditionalCompensation}
                onChangeText={(val) => {
                  setFieldValueAdditionalCompensation(val);
                  setStatusWasFieldEdited(true);
                }}
                returnKeyType={'done'}
              />
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Seniority Level</Text>
              <ModalSelector
                style={UiGlobalStyles.Dropdown.container}
                sectionStyle={UiGlobalStyles.DropdownItem.container}
                sectionTextStyle={UiGlobalStyles.DropdownItem.text}
                optionStyle={UiGlobalStyles.DropdownItem.container}
                optionTextStyle={UiGlobalStyles.DropdownItem.text}
                cancelStyle={UiGlobalStyles.DropdownItem.container}
                cancelTextStyle={UiGlobalStyles.DropdownItem.text}
                data={JOB_SENIORITY_LEVEL}
                supportedOrientations={['portrait']}
                accessible={true}
                scrollViewAccessibilityLabel={'Scrollable options'}
                cancelButtonAccessibilityLabel={'Cancel Button'}
                onChange={(option) => {
                  setFieldValueSelectedSeniorityLevel(option);
                }}
              >
                <View style={UiGlobalStyles.Dropdown.contentContainer}>
                  <TextInput
                    style={UiGlobalStyles.Dropdown.text}
                    editable={false}
                    value={fieldValueSelectedSeniorityLevel.label}
                  />
                  <View style={UiGlobalStyles.Dropdown.rightIcon} />
                </View>
              </ModalSelector>
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Location (Optional)</Text>
              {/* <InputField
                inputType='alphanumeric'
                initialText={fieldValueLocation}
                onChangeText={(val) => {
                  setFieldValueLocation(val.trim());
                  setStatusWasFieldEdited(true);
                }}
                returnKeyType={'done'}
              /> */}
              <GooglePlacesAutocomplete
                ref={locationRef}
                value={fieldValueLocation}
                placeholder='Location'
                onPress={(data, details = null) => {
                  // 'details' is provided when fetchDetails = true
                  setFieldValueLocation(data.description);
                }}
                query={{
                  key: 'AIzaSyDXnBEEINzThcbtzU-QMjhZ6ZVhB8oYUro',
                  language: 'en',
                }}
              />
              <Spacer height={UiGlobalDimens.General.separationMargin} />
              <Text style={UiGlobalStyles.Text.label}>Recruit From</Text>
              <ModalSelector
                style={UiGlobalStyles.Dropdown.container}
                sectionStyle={UiGlobalStyles.DropdownItem.container}
                sectionTextStyle={UiGlobalStyles.DropdownItem.text}
                optionStyle={UiGlobalStyles.DropdownItem.container}
                optionTextStyle={UiGlobalStyles.DropdownItem.text}
                cancelStyle={UiGlobalStyles.DropdownItem.container}
                cancelTextStyle={UiGlobalStyles.DropdownItem.text}
                data={JOB_RECRUIT_FROM}
                supportedOrientations={['portrait']}
                accessible={true}
                scrollViewAccessibilityLabel={'Scrollable options'}
                cancelButtonAccessibilityLabel={'Cancel Button'}
                onChange={(option) => {
                  setFieldValueRecruitFrom(option);
                }}
              >
                <View style={UiGlobalStyles.Dropdown.contentContainer}>
                  <TextInput
                    style={UiGlobalStyles.Dropdown.text}
                    editable={false}
                    value={fieldValueRecruitFrom.label}
                  />
                  <View style={UiGlobalStyles.Dropdown.rightIcon} />
                </View>
              </ModalSelector>
              <Spacer height={UiGlobalDimens.General.separationMargin} />

              {(ReduxStore.getState().ejfRequestData[
                RestApiConstants.RequestUris.LOG_IN_USER
              ].user.accountType !== 'searchFirm' && (
                <>
                  <Text style={UiGlobalStyles.Text.label}>Fee option</Text>
                  <RadioGroup
                    radioButtons={RADIO_GROUP_BUTTONS_FEE_OPTIONS}
                    onPress={(value) => {
                      setSelectedRadioGroupButtonFeePercentage(value);
                    }}
                    selectedId={selectedRadioGroupButtonFeePercentage}
                  />
                </>
              )) || (
                <>
                  <Text style={UiGlobalStyles.Text.label}>
                    Allow recruiters to repost this job on job boards?
                  </Text>
                  <Spacer height={moderateScale(6, AppDimens.SCALE_FACTOR)} />
                  <RadioGroup
                    layout='row'
                    radioButtons={RADIO_GROUP_BUTTONS_REPOST_PERMISSION_OPTIONS}
                    onPress={(value) => {
                      setFieldValueRadioGroupPermissionAllowRecruitersToRepost(
                        value
                      );
                    }}
                    selectedId={
                      fieldValueRadioGroupPermissionAllowRecruitersToRepost
                    }
                  />
                  <Spacer height={moderateScale(14, AppDimens.SCALE_FACTOR)} />
                  <Text
                    style={{
                      fontSize: moderateScale(16, AppDimens.SCALE_FACTOR),
                    }}
                  >
                    easyJOBFILL fee is 50% of the following
                  </Text>
                </>
              )}

              {(ReduxStore.getState().ejfRequestData[
                RestApiConstants.RequestUris.LOG_IN_USER
              ].user.accountType !== 'searchFirm' && (
                <>
                  {selectedRadioGroupButtonFeePercentage ===
                    'alternateTerms' && (
                    <>
                      <Text style={UiGlobalStyles.Text.label}>
                        Alternate Terms
                      </Text>
                      <InputField
                        inputType='alphanumeric'
                        placeholder={fieldValueAlternateTermsRequest}
                        onChangeText={(val) => {
                          setFieldValueAlternateTermsRequest(val.trim());
                          setStatusWasFieldEdited(true);
                        }}
                        returnKeyType={'done'}
                        editable={false}
                      />
                    </>
                  )}
                </>
              )) || (
                <>
                  {/* <Text
                    style={{
                      ...UiGlobalStyles.Text.label,
                      marginTop: moderateScale(12, AppDimens.SCALE_FACTOR),
                    }}
                  >
                    Terms
                  </Text>
                  <InputField
                    inputType='alphanumeric'
                    initialText={fieldValueClientSpecifiedTerms}
                    placeholder={'Terms'}
                    onChangeText={(val) => {
                      setFieldValueClientSpecifiedTerms(val.trim());
                      setStatusWasFieldEdited(true);
                    }}
                    returnKeyType={'done'}
                    editable={
                      typeof ReduxStore.getState().ejfRequestData[
                        RestApiConstants.RequestUris.LOG_IN_USER
                      ].user.adminAuthenticationKey !== 'undefined' ||
                      ReduxStore.getState().ejfRequestData[
                        RestApiConstants.RequestUris.LOG_IN_USER
                      ].user.accountType === 'searchFirm'
                    }
                  />
                  <Spacer height={moderateScale(18, AppDimens.SCALE_FACTOR)} /> */}
                  <Text style={UiGlobalStyles.Text.label}>Fee Type</Text>
                  <ModalSelector
                    style={UiGlobalStyles.Dropdown.container}
                    sectionStyle={UiGlobalStyles.DropdownItem.container}
                    sectionTextStyle={UiGlobalStyles.DropdownItem.text}
                    optionStyle={UiGlobalStyles.DropdownItem.container}
                    optionTextStyle={UiGlobalStyles.DropdownItem.text}
                    cancelStyle={UiGlobalStyles.DropdownItem.container}
                    cancelTextStyle={UiGlobalStyles.DropdownItem.text}
                    data={JOB_FEE_TYPE}
                    supportedOrientations={['portrait']}
                    accessible={true}
                    scrollViewAccessibilityLabel={'Scrollable options'}
                    cancelButtonAccessibilityLabel={'Cancel Button'}
                    onChange={(option) => {
                      setFieldValueSelectedFeeType(option);
                    }}
                  >
                    <View style={UiGlobalStyles.Dropdown.contentContainer}>
                      <TextInput
                        style={UiGlobalStyles.Dropdown.text}
                        editable={false}
                        value={fieldValueSelectedFeeType.label}
                      />
                      <View style={UiGlobalStyles.Dropdown.rightIcon} />
                    </View>
                  </ModalSelector>
                  <Text style={UiGlobalStyles.Text.label}>Client Fee</Text>
                  <CurrencyInput
                    style={UiGlobalStyles.Dropdown.text}
                    prefix={
                      fieldValueSelectedFeeType.key === JOB_FEE_TYPE[1].key
                        ? JOB_CURRENCY_SYMBOL[
                            fieldValueSelectedCurrencyType.key
                          ]
                          : ""
                    }
                    suffix={
                      fieldValueSelectedFeeType.key === JOB_FEE_TYPE[0].key
                        ? "%"
                          : ""
                    }
                    delimiter=','
                    separator='.'
                    precision={2}
                    minValue={0}
                    value={fieldValueFeeAmount}
                    onChangeValue={(val) => {
                      setFieldValueFeeAmount(val);
                      setStatusWasFieldEdited(true);
                    }}
                    returnKeyType={'done'}
                  />
                  <Text style={UiGlobalStyles.Text.label}>Guarentee Terms</Text>

                  <InputField
                    inputType='alphanumeric'
                    initialText={fieldValueClientSpecifiedTerms}
                    onChangeText={(val) => {
                      setFieldValueClientSpecifiedTerms(val.trim());
                      setStatusWasFieldEdited(true);
                    }}
                    returnKeyType={'done'}
                  />
                </>
              )}

              {ReduxStore.getState().ejfRequestData[
                RestApiConstants.RequestUris.LOG_IN_USER
              ].user.accountType !== 'searchFirm' && (
                <>
                  <Text
                    style={{
                      marginTop: moderateScale(12, AppDimens.SCALE_FACTOR),
                    }}
                  >
                    <Text style={UiGlobalStyles.Text.general}>
                      For Contract or Contingent Labor email
                    </Text>
                    <Text
                      style={UiGlobalStyles.Text.linkGeneral}
                      onPress={() => {
                        Linking.openURL('mailto:support@easyjobfill.com');
                      }}
                    >
                      {' '}
                      support@easyjobfill.com
                    </Text>
                    <Text style={UiGlobalStyles.Text.label}>.</Text>
                  </Text>
                </>
              )}

              <View
                style={
                  typeof SCREEN_PARAM_JOB !== 'undefined'
                    ? Styles.Views.buttonRightAlignedParentView
                    : Styles.Views.buttonsHorizontalParentView
                }
              >
                {typeof SCREEN_PARAM_JOB !== 'undefined' && (
                  <Button
                    style={Styles.Widgets.Button.containerButtonsHorizontalView}
                    title={
                      (SCREEN_PARAM_JOB.status === 'open'
                        ? 'Close'
                        : 'Reopen') + ' Job'
                    }
                    onPress={async () => {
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

                      if (SCREEN_PARAM_JOB.status === 'open') {
                        Alert.alert(
                          null,
                          'Are you sure you want to close this job?',
                          [
                            { text: 'Cancel' },
                            {
                              text: 'Close',
                              onPress: () => {
                                setStatusCurrentJobAction('closing');
                                setConfigShowTransparentCircleLoadingBar(true);

                                EjfApi.makeCloseJobRequestAsync(
                                  SCREEN_PARAM_JOB.id,
                                  (success, responseBodyJson, userMessage) => {
                                    setConfigShowTransparentCircleLoadingBar(
                                      false
                                    );

                                    if (success) {
                                      let baseMesg = 'Job closed successfully';
                                      ScreenUtils.compMakeGetJobsReqsAndNavgBackToParentScreenAsync(
                                        props,
                                        setConfigShowTransparentCircleLoadingBar,
                                        SCREEN_PARAM_JOB,
                                        reduxStoreAppStateState.screens
                                          .addOrUpdateJob,
                                        baseMesg + '.',
                                        baseMesg +
                                          ' but failed to get new job data.'
                                      );
                                    } else {
                                      Alert.alert(
                                        'Failed to close job.',
                                        userMessage,
                                        [{ text: 'OK' }],
                                        { cancelable: false }
                                      );
                                    }
                                  }
                                );
                              },
                            },
                          ],
                          { cancelable: true }
                        );
                      } else {
                        setStatusCurrentJobAction('reopening');
                        setConfigShowTransparentCircleLoadingBar(true);

                        EjfApi.makeReopenJobRequestAsync(
                          SCREEN_PARAM_JOB.id,
                          (success, responseBodyJson, userMessage) => {
                            setConfigShowTransparentCircleLoadingBar(false);

                            if (success) {
                              let baseMesg = 'Job reopened successfully';
                              ScreenUtils.compMakeGetJobsReqsAndNavgBackToParentScreenAsync(
                                props,
                                setConfigShowTransparentCircleLoadingBar,
                                SCREEN_PARAM_JOB,
                                reduxStoreAppStateState.screens.addOrUpdateJob,
                                baseMesg + '.',
                                baseMesg + ' but failed to get new job data.'
                              );
                            } else {
                              Alert.alert(
                                'Failed to reopen job.',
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
                )}
                <Button
                  style={[
                    typeof SCREEN_PARAM_JOB !== 'undefined'
                      ? Styles.Widgets.Button.containerButtonsHorizontalView
                      : Styles.Widgets.Button.containerButtonRightView,
                    typeof SCREEN_PARAM_JOB !== 'undefined'
                      ? {
                          marginLeft: moderateScale(28, AppDimens.SCALE_FACTOR),
                        }
                      : { marginLeft: 0 },
                  ]}
                  title={
                    (typeof SCREEN_PARAM_JOB === 'undefined'
                      ? 'Add'
                      : 'Update') + ' Job'
                  }
                  onPress={async () => {
                    if (
                      typeof fieldValueTitle === 'undefined' ||
                      fieldValueTitle === ''
                    ) {
                      Alert.alert(
                        null,
                        'Please add a title.',
                        [{ text: 'OK' }],
                        { cancelable: false }
                      );
                    } else if (
                      !/^[A-Za-z0-9,.\-\(\)\s]{4,}$/.test(fieldValueTitle)
                    ) {
                      Alert.alert(null, 'Title is invalid.', [{ text: 'OK' }], {
                        cancelable: false,
                      });
                    } else if (
                      typeof fieldValueDescriptionHtml === 'undefined' ||
                      fieldValueDescriptionHtml === ''
                    ) {
                      Alert.alert(
                        null,
                        'Please add a description.',
                        [{ text: 'OK' }],
                        { cancelable: false }
                      );
                    } else if (fieldValueDescriptionHtml.length > 30000) {
                      Alert.alert(
                        null,
                        'Description is too long.',
                        [{ text: 'OK' }],
                        { cancelable: false }
                      );
                    } else if (
                      typeof fieldValueExperienceRequirements === 'undefined'
                    ) {
                      Alert.alert(
                        null,
                        'At least one experience requirement is required.',
                        [{ text: 'OK' }],
                        { cancelable: false }
                      );
                    } else if (
                      fieldValueSelectedWorkModel.key ===
                        JOB_WORK_MODELS[2].key &&
                      (typeof fieldValueMinimumDaysInOffice === 'undefined' ||
                        fieldValueMinimumDaysInOffice === '')
                    ) {
                      Alert.alert(
                        null,
                        'A value for field "Minimum days in office" is required for work model "Hybrid".',
                        [{ text: 'OK' }],
                        { cancelable: false }
                      );
                    } else if (
                      fieldValueSelectedWorkModel.key ===
                        JOB_WORK_MODELS[2].key &&
                      (typeof fieldValueMinimumDaysInOffice === 'undefined' ||
                        !/^[0-9]{1}$/.test(fieldValueMinimumDaysInOffice))
                    ) {
                      Alert.alert(
                        null,
                        'Value for field "Minimum days in office" is invalid.',
                        [{ text: 'OK' }],
                        { cancelable: false }
                      );
                    } else if (
                      typeof fieldValueLocation !== 'undefined' &&
                      fieldValueLocation !== '' &&
                      !/^[A-Za-z0-9,.\(\) ]{4,}$/.test(fieldValueLocation)
                    ) {
                      Alert.alert(
                        null,
                        'Value for field "Location" is invalid.',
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

                      if (
                        ReduxStore.getState().ejfRequestData[
                          RestApiConstants.RequestUris.LOG_IN_USER
                        ].user.accountType !== 'searchFirm'
                      ) {
                        if (
                          typeof selectedRadioGroupButtonFeePercentage ===
                          'undefined'
                        ) {
                          Alert.alert(
                            null,
                            'Fee option required.',
                            [{ text: 'OK' }],
                            { cancelable: false }
                          );
                          return;
                        }
                      } else {
                        if (
                          typeof fieldValueClientName === 'undefined' ||
                          fieldValueClientName === ''
                        ) {
                          Alert.alert(
                            null,
                            "Please add the client's name.",
                            [{ text: 'OK' }],
                            { cancelable: false }
                          );
                          return;
                        } else if (
                          !/^[A-Za-z0-9+\\\/''!@#$%^&*?;:,(){}\[\]~`\-_.<>\s]{4,}$/.test(
                            fieldValueClientName
                          )
                        ) {
                          Alert.alert(
                            null,
                            'Client name invalid.',
                            [{ text: 'OK' }],
                            { cancelable: false }
                          );
                          return;
                        } else if (
                          typeof fieldValueClientSpecifiedTerms ===
                            'undefined' ||
                          fieldValueClientSpecifiedTerms === ''
                        ) {
                          Alert.alert(
                            null,
                            'Please add terms.',
                            [{ text: 'OK' }],
                            { cancelable: false }
                          );
                          return;
                        } else if (
                          !/^[A-Za-z0-9+\\\/''!@#$%^&*?;:,(){}\[\]~`\-_.<>\s]{4,}$/.test(
                            fieldValueClientSpecifiedTerms
                          )
                        ) {
                          Alert.alert(
                            null,
                            'Terms invalid.',
                            [{ text: 'OK' }],
                            { cancelable: false }
                          );
                          return;
                        }
                      }

                      Keyboard.dismiss();

                      let finalFeePercentage;
                      if (
                        selectedRadioGroupButtonFeePercentage ===
                        'alternateTerms'
                      ) {
                        finalFeePercentage =
                          selectedRadioGroupButtonFeePercentage;
                      } else if (
                        typeof fieldValueClientSpecifiedTerms !== 'undefined' &&
                        fieldValueClientSpecifiedTerms !== '' &&
                        fieldValueClientSpecifiedTerms !== null
                      ) {
                        finalFeePercentage = fieldValueFeeAmount;
                      } else {
                        finalFeePercentage = parseFloat(
                          selectedRadioGroupButtonFeePercentage
                        );
                      }

                      // Note: We cannot use null values as they get interpreted as the
                      //       string "null" by RESTEasy in the backend.
                      let newJob = {
                        type: fieldValueSelectedJobType.key,
                        title: fieldValueTitle,
                        clientName:
                          typeof fieldValueClientName === 'undefined'
                            ? undefined
                            : fieldValueClientName
                                .replace(/\s{2,}/g, ' ')
                                .trim(),
                        clientNameVisibility: fieldValueClientNameVisibility,
                        averageHoursPerWeek: fieldValueAverageHoursPerWeek,
                        overtimePay: fieldValueOvertimePay,
                        numberOfOpenPositions: parseInt(fieldValueNumberOfOpenPositions),
                        benefits: fieldValueBenefits,
                        formType: fieldValueFormType.key,
                        relocationExpense: fieldValueRelocationExpense,
                        sponsorship: fieldValueSponsorship,
                        travelRequired: fieldValueTravelRequired,
                        contractDuration: fieldValueContractDuration,
                        permissionAllowRecruitersToRepost:
                          fieldValueRadioGroupPermissionAllowRecruitersToRepost,
                        companyId:
                          ReduxStore.getState().ejfRequestData[
                            RestApiConstants.RequestUris.LOG_IN_USER
                          ].user.company.id,
                        descriptionHtml: fieldValueDescriptionHtml,
                        experienceRequirements:
                          fieldValueExperienceRequirements,
                        payType: fieldValueSelectedPayType.key,
                        exactPay: parseInt(fieldValueExactPay),
                        minimumPay: parseInt(fieldValueMinimumPay),
                        maximumPay: parseInt(fieldValueMaximumPay),
                        currencyType: fieldValueSelectedCurrencyType.key,
                        payFrequency: fieldValueSelectedPayFrequency.key,
                        additionalPay: 
                          typeof fieldValueAdditionalCompensation === 'undefined' || fieldValueAdditionalCompensation === null
                            ? undefined
                            : fieldValueAdditionalCompensation,
                        seniorityLevel: fieldValueSelectedSeniorityLevel.key,
                        workModel: fieldValueSelectedWorkModel.key,
                        numMinimumDaysInOffice: fieldValueMinimumDaysInOffice,
                        location:
                          fieldValueLocation === null
                            ? undefined
                            : fieldValueLocation,
                        recruitFrom: fieldValueRecruitFrom.key,
                        feePercentage: finalFeePercentage,
                        feeType: fieldValueSelectedFeeType.key,
                        feeFlatRate: parseInt(finalFeePercentage),
                        alternateTerms:
                          fieldValueAlternateTermsRequest === null
                            ? undefined
                            : fieldValueAlternateTermsRequest,
                        clientSpecifiedTerms:
                          fieldValueClientSpecifiedTerms === null
                            ? undefined
                            : fieldValueClientSpecifiedTerms,
                      };

                      if (typeof SCREEN_PARAM_JOB === 'undefined') {
                        setStatusCurrentJobAction('adding');
                        setConfigShowTransparentCircleLoadingBar(true);
                        EjfApi.makeAddJobRequestAsync(
                          newJob,
                          (success, responseBodyJson, userMessage) => {
                            setConfigShowTransparentCircleLoadingBar(false);

                            if (success) {
                              let baseMesg = 'Job added successfully';
                              ScreenUtils.compMakeGetJobsReqsAndNavgBackToParentScreenAsync(
                                props,
                                setConfigShowTransparentCircleLoadingBar,
                                newJob,
                                reduxStoreAppStateState.screens.addOrUpdateJob,
                                baseMesg + '.',
                                baseMesg + ' but failed to get new job data.'
                              );
                            } else {
                              Alert.alert(
                                'Failed to add job.',
                                userMessage,
                                [{ text: 'OK' }],
                                { cancelable: false }
                              );
                            }
                          }
                        );
                      } else {
                        newJob.id = SCREEN_PARAM_JOB.id;
                        setStatusCurrentJobAction('updating');
                        setConfigShowTransparentCircleLoadingBar(true);
                        EjfApi.makeUpdateJobRequestAsync(
                          newJob,
                          (success, responseBodyJson, userMessage) => {
                            setConfigShowTransparentCircleLoadingBar(false);

                            if (success) {
                              let baseMesg = 'Job updated successfully';
                              ScreenUtils.compMakeGetJobsReqsAndNavgBackToParentScreenAsync(
                                props,
                                setConfigShowTransparentCircleLoadingBar,
                                newJob,
                                reduxStoreAppStateState.screens.addOrUpdateJob,
                                baseMesg + '.',
                                baseMesg + ' but failed to get new job data.'
                              );
                            } else {
                              Alert.alert(
                                'Failed to update job.',
                                userMessage,
                                [{ text: 'OK' }],
                                { cancelable: false }
                              );
                            }
                          }
                        );
                      }
                    }
                  }}
                />
              </View>
            </>
          )}
        </ScrollView>
      )) || (
        <View style={AppStyles.Screen.container}>
          {/* --------------------- OR the "Candidates" section is selected --------------------- */}
          {(SCREEN_PARAM_JOB.candidates.length === 0 && (
            <View style={UiGlobalStyles.Text.centerScreenMessageContainer}>
              <Text style={UiGlobalStyles.Text.centerScreenMessage}>
                No candidates for this job
              </Text>
              <Spacer height={moderateScale(30, AppDimens.SCALE_FACTOR)} />
            </View>
          )) || (
            <View>
              <View
                style={[
                  AppStyles.General.centerHorizontal,
                  {
                    marginVertical: moderateScale(13, AppDimens.SCALE_FACTOR),
                  },
                ]}
              >
                <Text
                  style={[
                    AppStyles.General.centerHorizontal,
                    UiGlobalStyles.Text.header,
                  ]}
                >
                  Candidates for job "{SCREEN_PARAM_JOB.title}"
                </Text>
              </View>
              {typeof SCREEN_PARAM_JOB.candidates !== 'undefined' && (
                <ScrollView keyboardShouldPersistTaps={'handled'}>
                  {SCREEN_PARAM_JOB.candidates.map((item) => {
                    return (
                      <View key={item.id}>
                        <ListItem listItemObject={item} />
                        <View style={UiGlobalStyles.List.itemSeparator} />
                      </View>
                    );
                  })}
                </ScrollView>
              )}
            </View>
          )}
        </View>
      )}

      {typeof SCREEN_PARAM_JOB !== 'undefined' && (
        <>
          {selectedListObjectJobsStatus.key ===
            SCREEN_SECTION_LIST_OBJECTS[1].key &&
            ReduxStore.getState().ejfRequestData[
              RestApiConstants.RequestUris.LOG_IN_USER
            ].user.accountType === 'recruiter' && (
              <CircleFloatingButton
                iconName={'plus'}
                doesScreenHaveBottomNavigation={true}
                onPress={() => {
                  props.navigation.navigate('JobScreenNavAddCandidate', {
                    job: SCREEN_PARAM_JOB,
                  });
                }}
              />
            )}
          <View style={AppStyles.Footer.borderLine} />
          <Footer
            data={[
              {
                key: SCREEN_SECTION_LIST_OBJECTS[0].key,
                label: SCREEN_SECTION_LIST_OBJECTS[0].label,
                activeAssetImageName:
                  typeof SCREEN_PARAM_JOB === 'undefined'
                    ? 'icActionAddGray'
                    : 'icActionFolderOpenGray',
                inactiveAssetImageName:
                  typeof SCREEN_PARAM_JOB === 'undefined'
                    ? 'icActionAddBlack'
                    : 'icActionFolderOpenBlack',
                activeTextColor: AppColors.gray,
                inactiveTextColor: AppColors.black,
                isActive:
                  selectedListObjectJobsStatus.key ===
                  SCREEN_SECTION_LIST_OBJECTS[0].key,
                onPress: () => {
                  if (
                    selectedListObjectJobsStatus.key ===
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
                  selectedListObjectJobsStatus.key ===
                  SCREEN_SECTION_LIST_OBJECTS[1].key,
                onPress: () => {
                  if (
                    selectedListObjectJobsStatus.key ===
                    SCREEN_SECTION_LIST_OBJECTS[1].key
                  ) {
                    return;
                  }

                  setSelectedListObjectScreenSection(
                    SCREEN_SECTION_LIST_OBJECTS[1]
                  );
                },
              },
            ]}
          />
        </>
      )}
    </View>
  );
};

export default JobScreen;
