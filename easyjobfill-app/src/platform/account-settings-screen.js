/**
 * File:
 *   account-settings-screen.js
 */

import * as React from 'react';
import { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import { useSelector } from 'react-redux';
import { DevelopmentConstants, RegulationConstants } from '../constants';
import AsyncStorageKeys from '../database/async-storage-keys';
import ReducerActions from '../database/actions/reducer-actions';
import ReduxStore from '../database/redux-store';
import * as SopApi from '../rest-api/easyjobfill-api';
import { RestConstants } from '../rest-api';
import { LocationUtils } from '../utils';
import { AppColors, AppDimens } from './constants';
import AppStyles from './constants/app-styles';
import { Button, Spacer, TransparentCircleLoadingBar } from './global';
import Header from './global/header';
import InputField from './global/input-field';
import UiGlobalStyles from './global/styles';
import { ScreenUtils } from './utils';
import Styles from './account-settings-screen-styles';

const AccountSettings = (props) => {
  // const JOB_SHIFT_STATUS = props.route.params.jobShiftStatus;
  // Note: Even though this is the common way of checking the bluetooth status,
  //       this does not work as btStatus is constantly undefined for some
  //       reason.
  const storeEjfRequestDataState = useSelector((state) => state.ejfRequestData);
  const [showTransparentCircleLoadingBar, setShowTransparentCircleLoadingBar] =
    useState(false);

  const [jobShift, setJobShift] = useState();
  const [areAdvancedOptionsShown, setAreAdvancedOptionsShown] = useState(false);

  useEffect(() => {
    ReduxStore.dispatch(
      ReducerActions.AppState.General.setCurrentVisibleViewName(
        props.route.name + 'AccountSettings'
      )
    );

    // let _jobShift;
    // switch (JOB_SHIFT_STATUS) {
    //   case 'current':
    //     _jobShift = storeCurrentJobShiftsState[props.route.params.jobShiftId];
    //     break;
    //   case 'scheduled':
    //     _jobShift = storeScheduledJobShiftsState[props.route.params.jobShiftId];
    //     break;
    //   case 'recent':
    //     _jobShift = storeRecentJobShiftsState[props.route.params.jobShiftId];
    //     break;
    // }

    // setUserAccessRole(ScreenUtils.getUserJobShiftAccessRole(
    //     storeEjfRequestDataState[RestConstants.SopRequests.AUTHENTICATE],
    //        _jobShift));

    // if (typeof isBleReadTrackingToggleEnabled === 'undefined' ||
    //       typeof isBleAutomaticUnloadingToggleEnabled === 'undefined') {
    //   (async () => {
    //     let value = await AsyncStorage.getItem(
    //         AsyncStorageKeys.Settings.bleReadTrackingEnabledJobShiftId);
    //     let isBleReadTrckngEnabledForJobShift = false;
    //     if (value !== null && parseInt(value) === props.route.params.jobShiftId) {
    //       isBleReadTrckngEnabledForJobShift = true;
    //     }
    //     setIsBleReadTrackingToggleEnabled(isBleReadTrckngEnabledForJobShift);
    //     value = await AsyncStorage.getItem(
    //         AsyncStorageKeys.Settings.bleAutomaticUnloadingEnabledJobShiftId);
    //     let isBleAutoUnloadEnabledForJobShift = false;
    //     if (value !== null && parseInt(value) === props.route.params.jobShiftId) {
    //       isBleAutoUnloadEnabledForJobShift = true;
    //     }
    //     setIsBleAutomaticUnloadingToggleEnabled(isBleAutoUnloadEnabledForJobShift);
    //   })();
    // }

    // (async () => {
    //   const value =
    //       await AsyncStorage.getItem(
    //           AsyncStorageKeys.Settings.blePeripheralMinimumSignalStrength);
    //   if (value === null) {
    //     setBlePeripheralMinimumSignalStrength(
    //           RegulationConstants.Ble.MINIMUM_SIGNAL_STRENGTH);
    //   } else {
    //     setBlePeripheralMinimumSignalStrength(parseInt(value));
    //   }
    //   const value2 =
    //       await AsyncStorage.getItem(AsyncStorageKeys.Settings.bleScanTimeMs);
    //   let bleScanTime;
    //   if (value2 === null) {
    //     bleScanTime = RegulationConstants.Ble.SCAN_TIME_MS / 1000;
    //   } else {
    //     bleScanTime = parseInt(value2) / 1000;
    //   }
    //   setBleScanTimeSeconds(bleScanTime);
    //   const value3 =
    //       await AsyncStorage.getItem(AsyncStorageKeys.Settings.bleScanWaitTimeMs);
    //   if (value3 === null) {
    //     let bleScanWaitTime =
    //         RegulationConstants.Ble.TIMER_SCAN_BLE_AND_CHECK_TAGS_INTERVAL_MS -
    //             ( bleScanTime * 1000 );
    //     setBleScanWaitTimeSeconds(bleScanWaitTime / 1000);
    //   } else {
    //     setBleScanWaitTimeSeconds(parseInt(value3) / 1000);
    //   }
    //   const value4 =
    //       await AsyncStorage.getItem(
    //           AsyncStorageKeys.Settings.maximumUnseenTimeBeforeAutomaticUnloadMs);
    //   if (value4 === null) {
    //     setMaximumUnseenTimeBeforeAutomaticUnloadSeconds(
    //         RegulationConstants.Ble.MINIMUM_UNSEEN_TIME_BEOFRE_AUTOMATIC_UNLOAD_MS / 1000);
    //   } else {
    //     setMaximumUnseenTimeBeforeAutomaticUnloadSeconds(parseInt(value4));
    //   }
    //   const value5 =
    //       await AsyncStorage.getItem(
    //           AsyncStorageKeys.Settings.minimumDwellTimeBeforeAutomaticUnloadMs);
    //   if (value5 === null) {
    //     setMinimumDwellTimeBeforeAutomaticUnloadSeconds(
    //         RegulationConstants.Ble.MINIMUM_DWELL_TIME_BEFORE_AUTOMATIC_UNLOAD_MS / 1000);
    //   } else {
    //     setMinimumDwellTimeBeforeAutomaticUnloadSeconds(parseInt(value5));
    //   }
    // })();

    // We need to get the job shift from the database rather than parameters
    // in case it got updated in other views because the objects in props do not
    // get updated.
    // let jobShift;
    // switch (JOB_SHIFT_STATUS) {
    //   case 'current':
    //     jobShift = storeCurrentJobShiftsState[props.route.params.jobShiftId];
    //     break;
    //   case 'scheduled':
    //     jobShift = storeScheduledJobShiftsState[props.route.params.jobShiftId];
    //     break;
    //   case 'recent':
    //     jobShift = storeRecentJobShiftsState[props.route.params.jobShiftId];
    //     break;
    // }

    // setJobShift(jobShift);

    return () => {
      ReduxStore.dispatch(
        ReducerActions.AppState.General.setCurrentVisibleViewName(undefined)
      );
    };
  }, []);

  return (
    <View style={AppStyles.Screen.container}>
      {showTransparentCircleLoadingBar && (
        <TransparentCircleLoadingBar title={'Loading...'} />
      )}
      <Header
        {...props}
        title={'Account Settings'}
        setConfigShowSettingsDialog={false}
        enableBackButton={true}
        hideRightImage={true}
      />
      <Spacer height={moderateScale(14, AppDimens.SCALE_FACTOR)} />
      <ScrollView
        keyboardShouldPersistTaps={'handled'}
        contentContainerStyle={AppStyles.Screen.container}
      >
        {false && <Text style={Styles.Text.sectionHeader}>Main</Text>}
        <Text
          style={Styles.Text.main}
          onPress={() => {
            props.navigation.navigate('AccountSettingsNavASChangePhoneNumber');
          }}
        >
          Change phone number
        </Text>
        <Spacer height={moderateScale(10, AppDimens.SCALE_FACTOR)} />
        <View
          style={{
            borderBottomColor: 'gray',
            borderBottomWidth: moderateScale(1, AppDimens.SCALE_FACTOR),
          }}
        />
        <Spacer height={moderateScale(10, AppDimens.SCALE_FACTOR)} />
        <Text
          style={Styles.Text.main}
          onPress={() => {
            props.navigation.navigate('AccountSettingsNavASChangeEmailAddress');
          }}
        >
          Change email address
        </Text>
        <Spacer height={moderateScale(10, AppDimens.SCALE_FACTOR)} />
        <View
          style={{
            borderBottomColor: 'gray',
            borderBottomWidth: moderateScale(1, AppDimens.SCALE_FACTOR),
          }}
        />
        <Spacer height={moderateScale(10, AppDimens.SCALE_FACTOR)} />
        <Text
          style={Styles.Text.mainRed}
          onPress={() => {
            props.navigation.navigate('AccountSettingsNavASDeleteAccount');
          }}
        >
          Delete account
        </Text>
        <Spacer height={moderateScale(10, AppDimens.SCALE_FACTOR)} />
        <View
          style={{
            borderBottomColor: 'gray',
            borderBottomWidth: moderateScale(1, AppDimens.SCALE_FACTOR),
          }}
        />
      </ScrollView>
    </View>
  );
};

export default AccountSettings;
