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
  const [configShowSettingsDialog, setConfigShowSettingsDialog] =
    useState(false);
  const [
    configShowTransparentCircleLoadingBar,
    setConfigShowTransparentCircleLoadingBar,
  ] = useState(false);
  const [componentValuesSendMessageText, setComponentValuesSendMessageText] =
    useState();
  const refViewFlastList = useRef();
  const [currentUserJsonObject] = useState(
    ReduxStore.getState().ejfRequestData[
      RestApiConstants.RequestUris.LOG_IN_USER
    ].user
  );
  const [currentUserAccountType] = useState(currentUserJsonObject.accountType);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchQueryFieldLastTypedInAt, setSearchQueryFieldLastTypedInAt] =
    useState(0);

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

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        props.navigation.goBack(null);
        return true;
      }
    );
    return () => {
      ReduxStore.dispatch(
        ReducerActions.AppState.General.setCurrentVisibleScreenName(undefined)
      );
      backHandler.remove();
    };
  }, []);

  async function makeRequestAndUpdateSearchResults(query) {
    if (!query) {
      setSearchResults([]);
      return;
    }

    let queriedUsersJsonArray = [];
    await EjfApi.makeSearchUsersByNameRequestAsync(
      query.trim(),
      (success, responseBodyJson, userMessage) => {
        if (success) {
          let usersJsonArray = responseBodyJson.users;
          for (const user of usersJsonArray) {
            queriedUsersJsonArray.push({
              id: user.id,
              name: user.firstName + ' ' + user.lastName,
              accountType: user.accountType,
            });
          }
        }
      }
    );
    setSearchResults(queriedUsersJsonArray);
  }

  const ListItem = ({ listItemObject }) => {
    /* {
            "sentFrom": {
                "accountType": "recruiter",
                "id": 5
            },
            "id": 465062742023,
            "text": "Anytime.",
            "sentAt": "2023-12-20T21:41:46.567Z"
        } */
    let accntTypeFrmtd =
      listItemObject.accountType.substring(0, 1).toUpperCase() +
      listItemObject.accountType.substring(1);
    if (accntTypeFrmtd === 'SearchFirm') {
      accntTypeFrmtd = 'Search Firm';
    }
    let rowOneText = listItemObject.name + ' (' + accntTypeFrmtd + ')';
    let rowTwoText = '';
    let nameSplit = listItemObject.name.split(' ');
    let firstName = nameSplit[0].trim();
    let lastName = '';
    if (nameSplit.length > 1) {
      lastName = nameSplit[1].trim();
    }
    return (
      <View>
        <TouchableOpacity
          style={[UiGlobalStyles.ListItem.containerLargePadding]}
          onPress={() => {
            props.navigation.navigate('MessageThread', {
              userId: listItemObject.id,
              messageThread: {
                initiallySentToUser: {
                  firstName: firstName,
                  lastName: lastName,
                  accountType: listItemObject.accountType,
                  id: listItemObject.id,
                },
                initiallySentFromUser: currentUserJsonObject,
              },
              isNewMessage: true,
            });
          }}
        >
          <View>
            <Text style={AppStyles.Section.firstRowGreyText}>{rowOneText}</Text>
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
        title={'New Message'}
        enableBackButton={true}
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
      <View
        style={[
          {
            top: moderateScale(0.6, AppDimens.SCALE_FACTOR),
            paddingLeft: moderateScale(0, AppDimens.SCALE_FACTOR),
            paddingRight: moderateScale(0, AppDimens.SCALE_FACTOR),
            width: '100%',
            alignItems: 'center',
          },
        ]}
      >
        <TextInput
          style={{
            width: '100%',
            paddingLeft: moderateScale(8, AppDimens.SCALE_FACTOR),
            height: moderateScale(40, AppDimens.SCALE_FACTOR),
            padding: moderateScale(3, AppDimens.SCALE_FACTOR),
            borderWidth: 1,
            fontSize: moderateScale(18, AppDimens.SCALE_FACTOR),
          }}
          placeholder='Search users'
          value={searchQuery}
          onChangeText={(value) => {
            let valueFrmtd = value;
            setSearchQuery(valueFrmtd);
            if (valueFrmtd === '' || valueFrmtd.length <= 1) {
              setSearchResults([]);
              return;
            }

            // This doesn't perfectly make a request after the very last letter
            // the user has typed, but it is about 1 - 3 letters close.
            // However, the proper solution would be to run an infinite loop
            // that checks the last time a user has typed and if greater than
            // a specific threshold, make the request. This could maybe be
            // done in the future if the current method doesn't suffice.
            let currentTypeEventLastTypeEventDelta =
              Date.now() - searchQueryFieldLastTypedInAt;
            setSearchQueryFieldLastTypedInAt(Date.now());
            if (currentTypeEventLastTypeEventDelta < 1200) {
              setTimeout(() => {
                let currentTypeEventLastTypeEventDelta2 =
                  Date.now() - searchQueryFieldLastTypedInAt;
                let searchUsersReqsMadeAt =
                  ReduxStore.getState().ejfRequestMetadata[
                    RestApiConstants.RequestUris.SEARCH_USERS_BY_NAME
                  ].madeAt;
                let reqsNowDelta = Date.now() - searchUsersReqsMadeAt;
                if (
                  reqsNowDelta > 1200 &&
                  currentTypeEventLastTypeEventDelta2 > 2500
                ) {
                  makeRequestAndUpdateSearchResults(valueFrmtd);
                }
              }, 1200);
            } else {
              makeRequestAndUpdateSearchResults(valueFrmtd);
            }
          }}
        />
      </View>
      <View style={{ flex: 1 }}>
        {(searchQuery !== '' && searchResults.length === 0 && (
          <View style={UiGlobalStyles.Text.centerScreenMessageContainer}>
            <Text style={UiGlobalStyles.Text.centerScreenMessage}>
              No users found
            </Text>
            <Spacer height={moderateScale(30, AppDimens.SCALE_FACTOR)} />
          </View>
        )) || (
          <View
            style={{
              paddingBottom: moderateScale(50, AppDimens.SCALE_FACTOR),
            }}
          >
            <Spacer height={UiGlobalDimens.General.smallSeparationMargin} />
            <FlatList
              keyboardShouldPersistTaps={'handled'}
              ref={refViewFlastList}
              data={searchResults}
              renderItem={({ item }) => <ListItem listItemObject={item} />}
              ItemSeparatorComponent={() => (
                <View style={UiGlobalStyles.List.itemSeparator} />
              )}
              keyExtractor={(item) => {
                return item.id;
              }}
            />
          </View>
        )}
      </View>
    </View>
  );
};

export default MessageThreadScreen;
