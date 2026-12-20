/**
 * File:
 *     message-threads-screen.js
 */

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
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
} from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import {
  actions,
  RichEditor,
  RichToolbar,
} from 'react-native-pell-rich-editor';
import ModalSelector from 'react-native-modal-selector';
import AsyncStorage from '@react-native-async-storage/async-storage';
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
import { DateUtils, PhoneNumberUtils, ScreenUtils } from '../utils';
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
import Styles from './message-threads-screen-styles';

const MessageThreadsScreen = (props) => {
  const [configShowSettingsDialog, setConfigShowSettingsDialog] =
    useState(false);
  const [
    configShowTransparentCircleLoadingBar,
    setConfigShowTransparentCircleLoadingBar,
  ] = useState(false);
  const [statusIsRefreshingMessages, setStatusIsRefreshingMessages] =
    useState(false);
  const [componentValuesMessageThreads, setComponentValuesMessageThreads] =
    useState();
  const [currentUserJsonObject] = useState(
    ReduxStore.getState().ejfRequestData[
      RestApiConstants.RequestUris.LOG_IN_USER
    ].user
  );

  useEffect(() => {
    ReduxStore.dispatch(
      ReducerActions.AppState.General.setCurrentVisibleScreenName(
        props.route.name
      )
    );
    ReduxStore.dispatch(
      ReducerActions.AppState.Messages.setNumUnreadMessages(0)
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

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        props.navigation.goBack(null);
        return true;
      }
    );
    const focusListener = props.navigation.addListener('focus', () => {
      // Need to make the request delayed because otherwise it holds up the UI.
      setTimeout(async () => {
        setConfigShowTransparentCircleLoadingBar(true);
        await componentMakeGetMessageThreadsRequest();
        setConfigShowTransparentCircleLoadingBar(false);
      }, 100);
    });

    return () => {
      ReduxStore.dispatch(
        ReducerActions.AppState.General.setCurrentVisibleScreenName(undefined)
      );
      backHandler.remove();
      if (
        typeof focusListener !== 'undefined' &&
        typeof focusListener.remove !== 'undefined'
      ) {
        focusListener.remove();
      }
    };
  }, []);

  async function componentMakeGetMessageThreadsRequest() {
    /*
            Example:
            {
                "initiallySentToUser": {
                    "lastName": "Jones",
                    "firstName": "Mike",
                    "emailAddress": "mikejones35@domain.com",
                    "phoneNumber": "8490012121",
                    "accountType": "employee",
                    "id": 23
                },
                "lastMessage": {
                    "text": "Anytime.",
                    "sentFromUser": {
                        "id": 5,
                        "accountType": "recruiter",
                    },
                    "sentAt": "2023-12-20T21:41:46.567Z"
                },
                "id": 6180283,
                "initiallySentFromUser": {
                    "lastName": "Thomas",
                    "firstName": "Chris",
                    "emailAddress": "christhomas@domain.com",
                    "phoneNumber": "8490382141",
                    "accountType": "recruiter",
                    "id": 5
                }
            }
        */
    await EjfApi.makeGetMessageThreadsRequestAsync(
      (success, responseBodyJson, userMessage) => {
        if (success) {
          setComponentValuesMessageThreads(responseBodyJson.messageThreads);
        } else {
          Alert.alert(
            null,
            'Failed to load messages: ' + userMessage,
            [{ text: 'OK' }],
            { cancelable: false }
          );
        }
      }
    );
  }

  const ListItem = ({ listItemObject }) => {
    const oppositeUser =
      currentUserJsonObject.id === listItemObject.initiallySentFromUser.id
        ? listItemObject.initiallySentToUser
        : listItemObject.initiallySentFromUser;
    let accountType = oppositeUser.accountType;
    let accountTypeFrmtd =
      accountType.substring(0, 1).toUpperCase() + accountType.substring(1);
    accountTypeFrmtd =
      accountTypeFrmtd === 'Employee' ? 'Employer' : accountTypeFrmtd;
    if (accountType === 'searchFirm') {
      accountTypeFrmtd = 'Search Firm';
    }
    let rowOneText =
      oppositeUser.firstName +
      ' ' +
      oppositeUser.lastName +
      ' (' +
      accountTypeFrmtd +
      ')';
    let lastMesgSentAtDate = new Date(
      DateUtils.formatIso8601DateStringToIncludeLiterals(
        listItemObject.lastMessage.sentAt
      )
    );
    let lastMesgSentAtFrmtd =
      DateUtils.formatDateToMonthDayYear(lastMesgSentAtDate, true) +
      ' ' +
      DateUtils.formatDateToHourMinutes(lastMesgSentAtDate);
    let rowTwoText = lastMesgSentAtFrmtd;
    let rowThreeText = listItemObject.lastMessage.text;
    return (
      <View>
        <TouchableOpacity
          style={[UiGlobalStyles.ListItem.container]}
          onPress={() => {
            props.navigation.navigate('MessageThread', {
              messageThread: listItemObject,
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
                {rowOneText}
              </Text>
            </View>
            <Spacer height={moderateScale(0, AppDimens.SCALE_FACTOR)} />
            {rowTwoText != '' && (
              <Text style={AppStyles.Section.contentTextLarge}>
                {rowTwoText}
              </Text>
            )}
            <Spacer height={moderateScale(0, AppDimens.SCALE_FACTOR)} />
            {rowThreeText != '' && (
              <Text style={AppStyles.Section.contentTextLarge}>
                {rowThreeText}
              </Text>
            )}
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={AppStyles.Screen.container}>
      <Header
        {...props}
        title={'Messages'}
        enableBackButton={true}
        setConfigShowSettingsDialog={setConfigShowSettingsDialog}
        hideRightImage={true}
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
        <TransparentCircleLoadingBar title={'Loading messages'} />
      )}
      {(typeof componentValuesMessageThreads === 'undefined' && (
        <View style={UiGlobalStyles.Text.centerScreenMessageContainer}>
          <Text style={UiGlobalStyles.Text.centerScreenMessage}></Text>
          <Spacer height={moderateScale(30, AppDimens.SCALE_FACTOR)} />
        </View>
      )) || (
        <>
          {(componentValuesMessageThreads.length === 0 && (
            <View style={UiGlobalStyles.Text.centerScreenMessageContainer}>
              <Text style={UiGlobalStyles.Text.centerScreenMessage}>
                No messages
              </Text>
              <Spacer height={moderateScale(30, AppDimens.SCALE_FACTOR)} />
            </View>
          )) || (
            <View>
              <Spacer height={UiGlobalDimens.General.smallSeparationMargin} />
              <ScrollView
                keyboardShouldPersistTaps={'handled'}
                contentContainerStyle={AppStyles.Screen.flex1}
                refreshControl={
                  <RefreshControl
                    refreshing={statusIsRefreshingMessages}
                    onRefresh={() => {
                      setStatusIsRefreshingMessages(true);
                      (async () => {
                        await componentMakeGetMessageThreadsRequest();
                        setStatusIsRefreshingMessages(false);
                      })();
                    }}
                  />
                }
              >
                <>
                  {componentValuesMessageThreads.map((item) => {
                    return (
                      <View key={item.id}>
                        <ListItem listItemObject={item} />
                        <View style={UiGlobalStyles.List.itemSeparator} />
                      </View>
                    );
                  })}
                  <Spacer height={moderateScale(90, AppDimens.SCALE_FACTOR)} />
                </>
              </ScrollView>
            </View>
          )}
        </>
      )}
      <CircleFloatingButton
        iconName={'plus'}
        onPress={() => {
          props.navigation.navigate('MessagesNewMessage');
        }}
      />
    </View>
  );
};

export default MessageThreadsScreen;
