/**
 * File:
 *     message-thread-screen.js
 */

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  BackHandler,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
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
import {
  RandomUtils,
  DateUtils,
  PhoneNumberUtils,
  ScreenUtils,
} from '../utils';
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
import Styles from './message-thread-screen-styles';

const MessageThreadScreen = (props) => {
  /*
    props.route.params:
        "messageThread": {
            "initiallySentToUser": {
                "lastName": "Jones",
                "firstName": "Mike",
                "emailAddress": "darrin.miser@dlmprofessional.com",
                "phoneNumber": "8490012121",
                "accountType": "employee",
                "id": 23
            },
            "lastMessage": {
                "text": "No problem.",
                "sentAt": "2023-12-28T23:43:46.567Z",
                "sentFromUser": {
                    "accountType": "recruiter",
                    "id": 4
                }
            },
            "id": 5371063,
            "initiallySentFromUser": {
                "lastName": "George",
                "firstName": "Henry",
                "emailAddress": "henrygeorge@domain.com",
                "phoneNumber": "8490012121",
                "accountType": "recruiter",
                "id": 4
            }
        }
    */
  const [configShowSettingsDialog, setConfigShowSettingsDialog] =
    useState(false);
  const [
    configShowTransparentCircleLoadingBar,
    setConfigShowTransparentCircleLoadingBar,
  ] = useState(false);
  const [componentValueMessages, setComponentValueMessages] = useState();
  const [componentValueSendMessageText, setComponentValueSendMessageText] =
    useState();
  const [componentValueMessageThread, setComponentValueMessageThread] =
    useState();
  const refViewFlastList = useRef();
  const refSendMessageTextInput = useRef();
  const [currentUserJsonObject] = useState(
    ReduxStore.getState().ejfRequestData[
      RestApiConstants.RequestUris.LOG_IN_USER
    ].user
  );
  const [currentUserAccountType] = useState(currentUserJsonObject.accountType);
  const [oppositeUser] = useState(
    currentUserJsonObject.id ===
      props.route.params.messageThread.initiallySentFromUser.id
      ? props.route.params.messageThread.initiallySentToUser
      : props.route.params.messageThread.initiallySentFromUser
  );

  class MessageTimerTask {
    static interval;
  }
  function isMessageTimerRunning() {
    return typeof MessageTimerTask.interval !== 'undefined';
  }
  async function startMessageTimer(onPeripheralsReceived) {
    MessageTimerTask.interval = setInterval(() => {
      if (typeof componentValueMessageThread !== 'undefined') {
        componentMakeGetMessageThreadMessagesRequest(
          componentValueMessageThread.id
        );
      }
    }, 5000);
  }
  function stopMessageTimer() {
    if (typeof MessageTimerTask.interval !== 'undefined') {
      clearInterval(MessageTimerTask.interval);
      MessageTimerTask.interval = undefined;
    }
  }
  function stopAllTimers() {
    const intervalId = window.setInterval(function () {},
    Number.MAX_SAFE_INTEGER);
    for (let i = 1; i < intervalId; i++) {
      window.clearInterval(i);
    }
  }

  useEffect(() => {
    ReduxStore.dispatch(
      ReducerActions.AppState.General.setCurrentVisibleScreenName(
        props.route.name
      )
    );

    if (AppUtils.isUserLoggedIn()) {
      if (
        !DevelopmentConstants.ENABLE_DEVELOPMENT_MODE &&
        AppUtils.isUserTokenExpired()
      ) {
        AppUtils.logOutUser(props, true);
      }
    }

    if (props.route.params.isNewMessage) {
      let currMesgThreads =
        ReduxStore.getState().ejfRequestData[
          RestApiConstants.RequestUris.GET_MESSAGE_THREADS
        ].messageThreads;
      let foundMesgThread;
      for (const mesgThread of currMesgThreads) {
        if (
          mesgThread.initiallySentToUser.id === oppositeUser.id ||
          mesgThread.initiallySentFromUser.id === oppositeUser.id
        ) {
          foundMesgThread = mesgThread;
          break;
        }
      }

      if (typeof foundMesgThread === 'undefined') {
        setTimeout(() => {
          if (refSendMessageTextInput.current) {
            refSendMessageTextInput.current.focus();
          }
        }, 250);
      } else {
        setComponentValueMessageThread(foundMesgThread);

        setTimeout(async () => {
          // This #useEffect runs twice at the beginning, causing these requests to
          // run twice back to back, so we check if the request is currently being
          // made to not run it again.
          let getMesgsReqsMetadata =
            ReduxStore.getState().ejfRequestMetadata[
              RestApiConstants.RequestUris.GET_MESSAGES
            ];
          if (
            typeof getMesgsReqsMetadata === 'undefined' ||
            !getMesgsReqsMetadata.isCurrentlyBeingMade
          ) {
            setConfigShowTransparentCircleLoadingBar(true);
            await componentMakeGetMessageThreadMessagesRequest(
              foundMesgThread.id
            );
            setConfigShowTransparentCircleLoadingBar(false);
          }
        }, 100);
      }
    } else {
      setComponentValueMessageThread(props.route.params.messageThread);

      setTimeout(async () => {
        let getMesgsReqsMetadata =
          ReduxStore.getState().ejfRequestMetadata[
            RestApiConstants.RequestUris.GET_MESSAGES
          ];
        if (
          typeof getMesgsReqsMetadata === 'undefined' ||
          !getMesgsReqsMetadata.isCurrentlyBeingMade
        ) {
          setConfigShowTransparentCircleLoadingBar(true);
          await componentMakeGetMessageThreadMessagesRequest(
            props.route.params.messageThread.id
          );
          setConfigShowTransparentCircleLoadingBar(false);
        }
      }, 100);
    }

    setTimeout(function () {
      startMessageTimer();
    }, 1500);

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        props.navigation.navigate('MessageThreads');
        return true;
      }
    );
    return () => {
      ReduxStore.dispatch(
        ReducerActions.AppState.General.setCurrentVisibleScreenName(undefined)
      );
      backHandler.remove();
      if (isMessageTimerRunning()) {
        stopMessageTimer();
        // Just to be safe.
        stopAllTimers();
      }
    };
  }, [componentValueMessageThread]); // componentValueMessageThread must be here for the message timer task to work

  async function componentMakeGetMessageThreadMessagesRequest(messageThreadId) {
    await EjfApi.makeGetMessageThreadMessagesRequestAsync(
      messageThreadId,
      (success, responseBodyJson, userMessage) => {
        if (success) {
          setComponentValueMessages(responseBodyJson.messages);
          setTimeout(() => {
            if (refViewFlastList.current) {
              refViewFlastList.current.scrollToEnd();
            }
          }, 300);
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
    /* {
            "id": 465062742023,
            "sentFromUser": {
                "accountType": "recruiter",
                "id": 5
            },
            "text": "Anytime.",
            "sentAt": "2023-12-20T21:41:46.567Z"
        }
        */
    let isListItemFromOppositeAccountType;
    let isListItemUserCurrentUser;
    // If listItemObject.sentFromUser is undefined, that means this is a new thread
    // and this screen was started from the messages-new-message-screen.js.
    if (typeof listItemObject.sentFromUser === 'undefined') {
      isListItemFromOppositeAccountType = true;
      isListItemUserCurrentUser = true;
    } else {
      if (
        (listItemObject.sentFromUser.accountType === 'recruiter' &&
          currentUserAccountType === 'employee') ||
        (listItemObject.sentFromUser.accountType === 'employee' &&
          currentUserAccountType === 'recruiter')
      ) {
        isListItemFromOppositeAccountType = true;
      }
      if (listItemObject.sentFromUser.id === currentUserJsonObject.id) {
        if (currentUserAccountType === 'recruiter') {
          if (listItemObject.sentFromUser.accountType === 'recruiter') {
            isListItemUserCurrentUser = true;
          }
        } else if (currentUserAccountType === 'employee') {
          if (listItemObject.sentFromUser.accountType === 'employee') {
            isListItemUserCurrentUser = true;
          }
        }
      }
    }
    let rowOneText;
    if (isListItemFromOppositeAccountType || !isListItemUserCurrentUser) {
      rowOneText = oppositeUser.firstName + ' ' + oppositeUser.lastName;
    } else {
      rowOneText =
        currentUserJsonObject.firstName + ' ' + currentUserJsonObject.lastName;
    }
    let sentAtDate = new Date(
      DateUtils.formatIso8601DateStringToIncludeLiterals(listItemObject.sentAt)
    );
    let sentAtFrmtd =
      DateUtils.formatDateToMonthDayYear(sentAtDate, true) +
      ' ' +
      DateUtils.formatDateToHourMinutes(sentAtDate);
    let rowOneColumnTwoText = sentAtFrmtd;
    let rowTwoText = listItemObject.text;
    return (
      <View>
        <TouchableOpacity
          style={[UiGlobalStyles.ListItem.container]}
          disabled={true}
        >
          <View>
            <View
              style={[
                AppStyles.General.horizontalLayout,
                AppStyles.General.spaceBetween,
              ]}
            >
              <Text style={AppStyles.Section.firstRowBlueText}>
                {rowOneText}
              </Text>
              <Text style={AppStyles.Section.contentText}>
                {rowOneColumnTwoText}
              </Text>
            </View>
            <Spacer height={moderateScale(0.2, AppDimens.SCALE_FACTOR)} />
            {rowTwoText != '' && (
              <Text style={AppStyles.Section.contentTextLarge}>
                {rowTwoText}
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
        title={oppositeUser.firstName + ' ' + oppositeUser.lastName}
        enableBackButton={true}
        enableBackButtonOnPress={() => {
          props.navigation.navigate('MessageThreads');
        }}
        hideRightImage={true}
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
        <TransparentCircleLoadingBar title={'Loading messages'} />
      )}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'android' ? 'height' : 'padding'}
        keyboardVerticalOffset={
          Platform.OS === 'android'
            ? moderateScale(-200, AppDimens.SCALE_FACTOR)
            : moderateScale(52, AppDimens.SCALE_FACTOR)
        }
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={{ flex: 1 }}>
            {typeof componentValueMessages !== 'undefined' && (
              <>
                {(componentValueMessages.length === 0 && (
                  <View
                    style={UiGlobalStyles.Text.centerScreenMessageContainer}
                  >
                    <Text style={UiGlobalStyles.Text.centerScreenMessage}>
                      No messages
                    </Text>
                    <Spacer
                      height={moderateScale(30, AppDimens.SCALE_FACTOR)}
                    />
                  </View>
                )) || (
                  <View
                    style={{
                      paddingBottom: moderateScale(50, AppDimens.SCALE_FACTOR),
                    }}
                  >
                    <Spacer
                      height={UiGlobalDimens.General.smallSeparationMargin}
                    />
                    <FlatList
                      keyboardShouldPersistTaps={'handled'}
                      ref={refViewFlastList}
                      data={componentValueMessages}
                      renderItem={({ item }) => (
                        <ListItem listItemObject={item} />
                      )}
                      ItemSeparatorComponent={() => (
                        <View style={UiGlobalStyles.List.itemSeparator} />
                      )}
                      keyExtractor={(item) => {
                        return item.id;
                      }}
                    />
                  </View>
                )}
              </>
            )}
            <View
              style={[
                AppStyles.General.horizontalLayout,
                {
                  position: 'absolute',
                  bottom: -moderateScale(17, AppDimens.SCALE_FACTOR),
                  paddingLeft: moderateScale(0, AppDimens.SCALE_FACTOR),
                  paddingRight: moderateScale(0, AppDimens.SCALE_FACTOR),
                  paddingVertical: moderateScale(6, AppDimens.SCALE_FACTOR),
                  width: '100%',
                  alignItems: 'center',
                },
              ]}
            >
              <TextInput
                ref={refSendMessageTextInput}
                style={{
                  width: '77%',
                  height: moderateScale(40, AppDimens.SCALE_FACTOR),
                  padding: moderateScale(3, AppDimens.SCALE_FACTOR),
                  borderWidth: 1,
                  fontSize: moderateScale(18, AppDimens.SCALE_FACTOR),
                }}
                multiline={true}
                onChangeText={(val) => {
                  setComponentValueSendMessageText(val);
                }}
                value={componentValueSendMessageText}
              />
              <Button
                style={{
                  ...Styles.Widgets.Button.container,
                  width: '23%',
                  height: moderateScale(42, AppDimens.SCALE_FACTOR),
                  bottom: moderateScale(11, AppDimens.SCALE_FACTOR),
                }}
                title='Send'
                onPress={() => {
                  if (
                    typeof componentValueSendMessageText === 'undefined' ||
                    componentValueSendMessageText === ''
                  ) {
                    Alert.alert(
                      null,
                      'Please add a message.',
                      [{ text: 'OK' }],
                      { cancelable: false }
                    );
                  } else if (componentValueSendMessageText.length > 4900) {
                    Alert.alert(
                      null,
                      'Message is too long.',
                      [{ text: 'OK' }],
                      { cancelable: false }
                    );
                  } else {
                    let mesgObje = {
                      messageText: componentValueSendMessageText.trim(),
                      sentToUser: {
                        id: oppositeUser.id,
                        accountType: oppositeUser.accountType,
                      },
                    };
                    Keyboard.dismiss();
                    setComponentValueSendMessageText(undefined);
                    setConfigShowTransparentCircleLoadingBar(false);

                    EjfApi.makeCreateMessageRequestAsync(
                      mesgObje,
                      (success, responseBodyJson, userMessage) => {
                        setTimeout(() => {
                          if (refViewFlastList.current) {
                            refViewFlastList.current.scrollToEnd();
                          }
                        }, 0);

                        if (success) {
                          let newMesgObje = {
                            ...mesgObje,
                            id: RandomUtils.generateRandomNumber(10000, 999999),
                            sentAt: new Date().toISOString(),
                          };
                          let currDate = new Date();
                          if (typeof componentValueMessages === 'undefined') {
                            /*
                                                    newMesgObje:
                                                    {
                                                        "messageText": "My message",
                                                        "sentToUser": {
                                                            "id": 7,
                                                            "accountType": "recruiter"
                                                        },
                                                        "id": 236664
                                                    }
                                                    */
                            setComponentValueMessages([
                              {
                                ...newMesgObje,
                                text: newMesgObje.messageText,
                                sentFromUser: {
                                  id: currentUserJsonObject.id,
                                  accountType:
                                    currentUserJsonObject.accountType,
                                },
                              },
                            ]);
                          } else {
                            setComponentValueMessages([
                              ...componentValueMessages,
                              {
                                // Generate a random number for the ID to prevent an error
                                // showing on the FlatList.
                                id: RandomUtils.generateRandomNumber(
                                  10000,
                                  999999
                                ),
                                text: componentValueSendMessageText,
                                sentAt: currDate.toISOString(),
                                sentFromUser: {
                                  id: currentUserJsonObject.id,
                                  accountType:
                                    currentUserJsonObject.accountType,
                                },
                              },
                            ]);
                          }

                          /*
                                                Use this if you want to update the message thread manually rather than
                                                making a request on the message threads screen.
                                                let currMesgThreads = ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.GET_MESSAGE_THREADS].messageThreads;
                                                for (const mesgThread of currMesgThreads) {
                                                    if (mesgThread.id === props.route.params.messageThread.id) {
                                                        mesgThread.lastMessage = {
                                                            'sentFromUser': {
                                                                'id': currentUserJsonObject.id,
                                                                'accountType': currentUserJsonObject.accountType,
                                                            },
                                                            'text': componentValueSendMessageText,
                                                            'sentAt': currDate.toISOString(),
                                                        }
                                                        break;
                                                    }
                                                }
                                                ReduxStore.dispatch(ReducerActions.EjfRequestData.setData(RestApiConstants.RequestUris.GET_MESSAGE_THREADS, {
                                                    'messageThreads': currMesgThreads,
                                                    'userId': currentUserJsonObject.id,
                                                }));
                                                */
                        } else {
                          Alert.alert(
                            null,
                            'Failed to send message: ' + userMessage,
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
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </View>
  );
};

export default MessageThreadScreen;
