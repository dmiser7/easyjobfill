/*
 * File:
 *     home-screen.js
 */

import * as React from 'react';
import { useEffect, useState } from 'react';
import {
  Alert,
  BackHandler,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { moderateScale } from 'react-native-size-matters';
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
import { RandomUtils, DateUtils } from '../utils';
import { AppColors, AppDimens } from './constants';
import AppStyles from './constants/app-styles';
import CircleFloatingButton from './global/circle-floating-button';
import { CircleLoadingBar, Spacer } from './global';
import Dialog from './global/dialog';
import Footer from './global/footer';
import Header from './global/header';
import UiGlobalDimens from './global/dimens';
import UiGlobalStyles from './global/styles';
import Svgs from '../../assets/svgs/svgs';
import { ScreenUtils } from './utils';
import Styles from './job-screen-styles';

const HomeScreen = (props) => {
  const reduxStoreRequestDataState = useSelector(
    (state) => state.ejfRequestData
  );
  const reduxStoreRequestMetadataState = useSelector(
    (state) => state.ejfRequestMetadata
  );
  const [componentValuesJobs, setComponentValuesJobs] = useState();
  // For some reason, leaving componentValuesUserFavoriteJobs undefined throws some unexplainable error
  // in the rendered View, even though an undefined value is checked.
  const [componentValuesUserFavoriteJobs, setComponentValuesUserFavoriteJobs] =
    useState([]);
  const [
    configJobListOnLongPressOptionsListSelectedJob,
    setConfigJobListOnLongPressOptionsListSelectedJob,
  ] = useState(undefined);
  const [configShowCircleLoadingBar, setConfigShowCircleLoadingBar] =
    useState(false);
  const [configShowSettingsDialog, setConfigShowSettingsDialog] =
    useState(false);
  const [statusIsRefreshingJobs, setStatusIsRefreshingJobs] = useState(false);
  const [stateJobsLastRefreshedAt, setStateJobsLastRefreshedAt] = useState(0);
  const SCREEN_SECTION_LIST_OBJECTS = Object.freeze([
    { key: 'open', label: 'Open' },
    { key: 'closed', label: 'Closed' },
    { key: 'favorites', label: 'Favorites' },
  ]);
  const [selectedListObjectScreenSection, setSelectedListObjectScreenSection] =
    useState(SCREEN_SECTION_LIST_OBJECTS[0]);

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

    // let uriPath = RestApiConstants.RequestUris.createGetJobsByCompanyIdRequestUri('current');
    // if (!( uriPath in reduxStoreRequestMetadataState ) || !reduxStoreRequestMetadataState[uriPath].wasSuccessful) {
    //     // TODO: Check if progress bar should be set to true here.
    //     (async () => {
    //         // let didBusnUnitReqsFail = false;
    //         // await EjfApi.makeGetBusinessUnitsRequestAsync((success) => {
    //         //   if (!success) {
    //         //     didBusnUnitReqsFail = true;
    //         //   }
    //         // });
    //         // if (!didBusnUnitReqsFail) {
    //         //   let busnUnitListObjes = setUpBusinessUnitsList();
    //         //   componentMakeGetJobsForUserRequestAsync(selectedListObjectScreenSection, true,
    //         //       busnUnitListObjes);
    //         // } else {
    //         //   setConfigShowCircleLoadingBar(false);
    //         // }
    //     })();
    // } else {
    //     setUpComponentValuesJobs(selectedListObjectScreenSection);

    //     //setConfigShowCircleLoadingBar(false);
    // }

    // Needed for all screens after this screen.
    // Note: It is important that we use this method to set functions that are globally
    //       accessible because screens are not re-rendered in React Native when being
    //       returned no, and there is no solution.
    ReduxStore.dispatch(
      ReducerActions.AppState.Screens.Home.setFunctions(
        setUpComponentValuesJobs
      )
    );

    ScreenUtils.componentMakeGetJobsForUserRequestAsync(
      onMakeGetJobsByCompanyIdRequestFinishedCallback
    );

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        BackHandler.exitApp();
        return true;
      }
    );
    const focusListener = props.navigation.addListener('focus', () => {
      setSelectedListObjectScreenSection(SCREEN_SECTION_LIST_OBJECTS[0]);

      let restApiConstantsReqsUriKey =
        ReduxStore.getState().ejfRequestData[
          RestApiConstants.RequestUris.LOG_IN_USER
        ].user.accountType === 'recruiter'
          ? RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
          : RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID;
      if (
        typeof ReduxStore.getState().ejfRequestData[restApiConstantsReqsUriKey]
          .jobs !== 'undefined'
      ) {
        setUpComponentValuesJobs(selectedListObjectScreenSection);
        setUpComponentValuesUserFavoriteJobs();
      }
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

  function onMakeGetJobsByCompanyIdRequestFinishedCallback(success, newJobs) {
    setConfigShowCircleLoadingBar(false);

    if (success && typeof newJobs !== 'undefined') {
      setUpComponentValuesJobs(selectedListObjectScreenSection);
      setUpComponentValuesUserFavoriteJobs();

      if (
        DevelopmentConstants.ENABLE_DEVELOPMENT_MODE &&
        DevelopmentConstants.STATE_AUTO_OPEN_JOB_SCREEN
      ) {
        // Note: We cannot use the state from useSelect() here as it does
        //       not get updated until after this request method call
        //       finishes.
        if (newJobs.length > 0) {
          if (DevelopmentConstants.STATE_AUTO_OPEN_JOB_SCREEN_JOB_ID) {
            for (const job of newJobs) {
              if (
                job.id ===
                DevelopmentConstants.STATE_AUTO_OPEN_JOB_SCREEN_JOB_ID
              ) {
                openJobScreen(job, 'update');
                break;
              }
            }
          }
        }
      }
    }
  }

  /**
   * Open the Add or Job screen.
   * @param {Object} job      The job to use if updating a job; undefined otherwise
   */
  function openJobScreen(job, mode) {
    props.navigation.navigate('Job', {
      job: job,
    });
  }

  // /**
  // * Set up the business units list
  // * @return {Array} An array of the business unit list objects
  // */
  // function setUpBusinessUnitsList() {
  //     let busnUnits =
  //             ReduxStore.getState().ejfRequestData[
  //                     RestApiConstants.RequestUris.BUSINESS_UNITS].data;
  //     // Need to add keys "key" and "label" to each of the business unit objects
  //     // as the ModalSelector component requires it.
  //     let newBusnUnits = [
  //         {
  //             key: 'sectionBusinessUnits',
  //             label: 'Business Units',
  //             section: true,
  //         },
  //         {
  //             key: 'allJobs',
  //             label: 'All Jobs',
  //         },
  //     ];
  //     for (let busnUnit of busnUnits) {
  //         newBusnUnits.push({
  //             ...busnUnit,
  //             business_unit_id: parseInt(busnUnit.business_unit_id),
  //             key: busnUnit.business_unit_id,
  //             label: busnUnit.business_unit_name,
  //         });
  //     }
  //     setBusinessUnitListObjects(newBusnUnits);
  //     return newBusnUnits;
  // }

  /**
   * Set up the jobs component values.
   * @param {Number} jobsStatusListObject     The selected jobs status list object
   */
  function setUpComponentValuesJobs(jobsStatusListObject) {
    let jobs = [];
    /*
        Need to use ReduxStore store object directly rather than the useSelector
        variables to get data from the store as useSelector does not update the
        data after the component has rendered.
        */
    let restApiConstantsReqsUriKey =
      ReduxStore.getState().ejfRequestData[
        RestApiConstants.RequestUris.LOG_IN_USER
      ].user.accountType === 'recruiter'
        ? RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
        : RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID;
    if (
      typeof ReduxStore.getState().ejfRequestData[restApiConstantsReqsUriKey]
        .jobs === 'undefined'
    ) {
      return;
    }
    ReduxStore.getState().ejfRequestData[restApiConstantsReqsUriKey].jobs.sort(
      function (a, b) {
        let keyA = new Date(a.createdAt),
          keyB = new Date(b.createdAt);
        if (keyA < keyB) return 1;
        if (keyA > keyB) return -1;
        return 0;
      }
    );
    for (const job of ReduxStore.getState().ejfRequestData[
      restApiConstantsReqsUriKey
    ].jobs) {
      switch (job.status) {
        case SCREEN_SECTION_LIST_OBJECTS[0].key:
          if (jobsStatusListObject.key === SCREEN_SECTION_LIST_OBJECTS[0].key) {
            // Generate a random number to prevent the following error from
            // showing: "Encountered two children with the same key"
            job.key = RandomUtils.generateRandomNumber(10000, 999999);
            jobs.push(job);
          }
          break;
        case SCREEN_SECTION_LIST_OBJECTS[1].key:
          if (jobsStatusListObject.key === SCREEN_SECTION_LIST_OBJECTS[1].key) {
            job.key = RandomUtils.generateRandomNumber(10000, 999999);
            jobs.push(job);
          }
          break;
      }
    }
    setComponentValuesJobs(jobs);
  }

  function setUpComponentValuesUserFavoriteJobs() {
    let restApiConstantsReqsUriKey =
      ReduxStore.getState().ejfRequestData[
        RestApiConstants.RequestUris.LOG_IN_USER
      ].user.accountType === 'recruiter'
        ? RestApiConstants.RequestUris.GET_JOBS_WITHIN_LAST_N_DAYS
        : RestApiConstants.RequestUris.GET_JOBS_BY_COMPANY_ID;
    let jobsReqsJobs =
      ReduxStore.getState().ejfRequestData[restApiConstantsReqsUriKey].jobs;
    if (typeof jobsReqsJobs !== 'undefined') {
      let userFavoriteJobs = [];
      let userFavoriteJobIdsArray =
        ReduxStore.getState().ejfRequestData[
          RestApiConstants.RequestUris.LOG_IN_USER
        ].user.favorites.jobIds;
      for (const job of jobsReqsJobs) {
        for (const userFavJobId of userFavoriteJobIdsArray) {
          if (job.id === userFavJobId) {
            userFavoriteJobs.push(job);
          }
        }
      }
      setComponentValuesUserFavoriteJobs(userFavoriteJobs);
    }
  }

  const ListItem = ({ listItemObject }) => {
    // This is need on log out as the list is still active before the user data gets cleared, causing an error
    // to be thrown the if the user object is accessed.
    if (
      typeof ReduxStore.getState().ejfRequestData[
        RestApiConstants.RequestUris.LOG_IN_USER
      ].user === 'undefined'
    ) {
      return null;
    }

    let createdAtFrmtd = '';
    /*if (listItemObject.createdAt != null) {
            let createdAtDate;
            createdAtDate = new Date(DateUtils.formatIso8601DateStringToIncludeLiterals(listItemObject.createdAt));
            if (selectedListObjectScreenSection.key === 'inReview' && new Date().getDate() != createdAtDate.getDate()) {
                createdAtFrmtd += DateUtils.formatDateToMonthDayYear(createdAtDate, true) + ' ';
            }
            createdAtFrmtd += DateUtils.formatDateToHourMinutes(createdAtDate);
        }*/
    let rowTwoText = listItemObject.company.name;
    let rowThreeText = '';
    switch (listItemObject.type) {
      case 'fullTime':
        rowThreeText = 'Full Time';
        break;
      case 'partTime':
        rowThreeText = 'Part Time';
        break;
      case 'contract':
        rowThreeText = 'Contract';
        break;
      case 'contractToHire':
        rowThreeText = 'Contract To Hire';
        break;
      case 'temporary':
        rowThreeText = 'Temporary';
        break;
    }
    rowThreeText = StringUtils.capitalizeFirstLetterOfEachWord(rowThreeText);
    let rowFourText = '';
    switch (listItemObject.workModel) {
      case 'remote':
        rowFourText = 'Remote';
        break;
      case 'hybrid':
        rowFourText = 'Hybrid';
        break;
      case 'inOffice':
        rowFourText = 'On Site';
        break;
      case 'onTheRoad':
        rowFourText = 'On The Road';
        break;
    }
    let rowFiveText = '';
    if (
      typeof listItemObject.scheduleDescription !== 'undefined' &&
      listItemObject.scheduleDescription !== null
    ) {
      rowFiveText = listItemObject.scheduleDescription;
      if (listItemObject.workModel === 'hybrid') {
        let textDayEnd = listItemObject.numMinimumDaysInOffice === 1 ? '' : 's';
        rowFiveText +=
          ' (' +
          listItemObject.numMinimumDaysInOffice +
          ' day' +
          textDayEnd +
          ' in office)';
      }
    }
    let isFavorite = false;
    if (
      selectedListObjectScreenSection.key !== SCREEN_SECTION_LIST_OBJECTS[2].key
    ) {
      for (userFavoriteJob of componentValuesUserFavoriteJobs) {
        if (userFavoriteJob.id === listItemObject.id) {
          isFavorite = true;
        }
      }
    }
    let isLastItem = false;
    if (
      selectedListObjectScreenSection.key === SCREEN_SECTION_LIST_OBJECTS[2].key
    ) {
      isLastItem =
        listItemObject.id ===
        componentValuesUserFavoriteJobs[
          componentValuesUserFavoriteJobs.length - 1
        ].id;
    } else {
      isLastItem =
        listItemObject.id ===
        componentValuesJobs[componentValuesJobs.length - 1].id;
    }
    return (
      <View>
        <TouchableOpacity
          style={[
            AppStyles.General.horizontalLayout,
            AppStyles.General.spaceBetween,
            UiGlobalStyles.ListItem.container,
          ]}
          onPress={() => {
            openJobScreen(listItemObject, 'update');
          }}
          onLongPress={() => {
            setConfigJobListOnLongPressOptionsListSelectedJob(listItemObject);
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
                {listItemObject.title}
              </Text>
              {isFavorite && (
                <Image
                  style={{
                    bottom: moderateScale(1.3, AppDimens.SCALE_FACTOR),
                    width: moderateScale(21.2, AppDimens.SCALE_FACTOR),
                    height: moderateScale(21.2, AppDimens.SCALE_FACTOR),
                    marginLeft: moderateScale(5.3, AppDimens.SCALE_FACTOR),
                  }}
                  source={AssetImages.icYellowStar}
                />
              )}
            </View>
            {rowTwoText != '' &&
              ReduxStore.getState().ejfRequestData[
                RestApiConstants.RequestUris.LOG_IN_USER
              ].user.accountType === 'recruiter' && (
                <Text style={AppStyles.Section.contentTextLargeBold}>
                  {rowTwoText}
                </Text>
              )}
            {rowThreeText != '' && (
              <Text style={AppStyles.Section.contentText}>{rowThreeText}</Text>
            )}
            {rowFourText != '' && (
              <Text style={AppStyles.Section.contentText}>{rowFourText}</Text>
            )}
            {rowFiveText != '' &&
              (ReduxStore.getState().ejfRequestData[
                RestApiConstants.RequestUris.LOG_IN_USER
              ].user.accountType === 'employee' ||
                ReduxStore.getState().ejfRequestData[
                  RestApiConstants.RequestUris.LOG_IN_USER
                ].user.accountType === 'searchFirm') && (
                <Text style={AppStyles.Section.contentText}>{rowFiveText}</Text>
              )}
            {createdAtFrmtd !== '' && (
              <Text style={AppStyles.Section.contentText}>
                {createdAtFrmtd}
              </Text>
            )}
          </View>
          {/*
                    <TouchableOpacity
                        style={[
                            UiGlobalStyles.LargeImageButton.container,
                            {
                                paddingLeft: UiGlobalDimens.LargeImageButton.Container.largePadding,
                            }
                        ]}
                        onPress={() => {
                            openJobScreen(listItemObject, 'update');
                        }}>
                        <Svgs.EjfNavigateRightBlueSvg
                            width={UiGlobalDimens.LargeImageButton.Container.widthAndHeight}
                            height={UiGlobalDimens.LargeImageButton.Container.widthAndHeight}
                        />
                    </TouchableOpacity>
                    */}
        </TouchableOpacity>
        {/*
                    listItemObject.id === componentValuesJobs[componentValuesJobs.length - 1].id && (
                        <View style={UiGlobalStyles.List.itemSeparator} />
                    )
                */}
      </View>
    );
  };

  let isJobListOnLongPressOptionSelectedJobInUserFavorites = false;
  if (typeof configJobListOnLongPressOptionsListSelectedJob !== 'undefined') {
    let userJsonObje =
      ReduxStore.getState().ejfRequestData[
        RestApiConstants.RequestUris.LOG_IN_USER
      ].user;
    let userFavoriteJobIdsJsonArray = userJsonObje.favorites.jobIds;
    isJobListOnLongPressOptionSelectedJobInUserFavorites =
      userFavoriteJobIdsJsonArray.includes(
        configJobListOnLongPressOptionsListSelectedJob.id
      );
  }

  return (
    <View style={AppStyles.Screen.container}>
      <Header
        {...props}
        title={'My Jobs'}
        setConfigShowSettingsDialog={setConfigShowSettingsDialog}
      />
      {typeof configJobListOnLongPressOptionsListSelectedJob !==
        'undefined' && (
        <Dialog
          type={'list'}
          data={[
            ...(isJobListOnLongPressOptionSelectedJobInUserFavorites
              ? [
                  {
                    key: 'removeFromFavorites',
                    label: 'Remove from favorites',
                    svgName: 'IconXRed',
                    onPress: () => {
                      let userJsonObje =
                        ReduxStore.getState().ejfRequestData[
                          RestApiConstants.RequestUris.LOG_IN_USER
                        ].user;
                      EjfApi.makeRemoveUserFavoriteJobRequest(
                        configJobListOnLongPressOptionsListSelectedJob.id,
                        userJsonObje.id,
                        userJsonObje.accountType,
                        (success, responseBodyJson, userMessage) => {
                          setConfigJobListOnLongPressOptionsListSelectedJob(
                            undefined
                          );

                          if (success) {
                            let userJsonObje =
                              ReduxStore.getState().ejfRequestData[
                                RestApiConstants.RequestUris.LOG_IN_USER
                              ].user;
                            let userFavoriteJobIdsJsonArray =
                              userJsonObje.favorites.jobIds;
                            const index = userFavoriteJobIdsJsonArray.indexOf(
                              configJobListOnLongPressOptionsListSelectedJob.id
                            );
                            if (index > -1) {
                              userFavoriteJobIdsJsonArray.splice(index, 1);
                            }
                            userJsonObje.favorites.jobIds =
                              userFavoriteJobIdsJsonArray;

                            ReduxStore.dispatch(
                              ReducerActions.EjfRequestData.setData(
                                RestApiConstants.RequestUris.LOG_IN_USER,
                                {
                                  ...ReduxStore.getState().ejfRequestData[
                                    RestApiConstants.RequestUris.LOG_IN_USER
                                  ],
                                  user: userJsonObje,
                                }
                              )
                            );
                            setUpComponentValuesUserFavoriteJobs();
                          } else {
                            Alert.alert(
                              'Failed to remove favorite.',
                              userMessage,
                              [{ text: 'OK' }],
                              { cancelable: false }
                            );
                          }
                        }
                      );
                    },
                  },
                ]
              : [
                  {
                    key: 'addToFavorites',
                    label: 'Add to favorites',
                    svgName: 'IconPlusSign',
                    onPress: () => {
                      let userJsonObje =
                        ReduxStore.getState().ejfRequestData[
                          RestApiConstants.RequestUris.LOG_IN_USER
                        ].user;
                      EjfApi.makeAddUserFavoriteJobRequest(
                        configJobListOnLongPressOptionsListSelectedJob.id,
                        userJsonObje.id,
                        userJsonObje.accountType,
                        (success, responseBodyJson, userMessage) => {
                          setConfigJobListOnLongPressOptionsListSelectedJob(
                            undefined
                          );

                          if (success) {
                            let userJsonObje =
                              ReduxStore.getState().ejfRequestData[
                                RestApiConstants.RequestUris.LOG_IN_USER
                              ].user;
                            let userFavoriteJobIdsJsonArray =
                              userJsonObje.favorites.jobIds;
                            userFavoriteJobIdsJsonArray.push(
                              configJobListOnLongPressOptionsListSelectedJob.id
                            );
                            userJsonObje.favorites.jobIds =
                              userFavoriteJobIdsJsonArray;

                            ReduxStore.dispatch(
                              ReducerActions.EjfRequestData.setData(
                                RestApiConstants.RequestUris.LOG_IN_USER,
                                {
                                  ...ReduxStore.getState().ejfRequestData[
                                    RestApiConstants.RequestUris.LOG_IN_USER
                                  ],
                                  user: userJsonObje,
                                }
                              )
                            );
                            setUpComponentValuesUserFavoriteJobs();
                          } else {
                            Alert.alert(
                              'Failed to add favorite.',
                              userMessage,
                              [{ text: 'OK' }],
                              { cancelable: false }
                            );
                          }
                        }
                      );
                    },
                  },
                ]),
            {
              key: 'cancel',
              label: 'Cancel',
              onPress: () => {
                setConfigJobListOnLongPressOptionsListSelectedJob(undefined);
              },
            },
          ]}
        />
      )}
      {configShowSettingsDialog && (
        <Dialog
          type={'list'}
          data={ScreenUtils.getHeaderSettingsListDialogLogOutListItems(
            props,
            setConfigShowSettingsDialog
          )}
        />
      )}
      {(configShowCircleLoadingBar && (
        <CircleLoadingBar title='Loading...' />
      )) || (
        <>
          {(typeof ReduxStore.getState().ejfRequestData[
            RestApiConstants.RequestUris.LOG_IN_USER
          ].user !== 'undefined' &&
            ReduxStore.getState().ejfRequestData[
              RestApiConstants.RequestUris.LOG_IN_USER
            ].user.accountType === 'recruiter' &&
            ReduxStore.getState().ejfRequestData[
              RestApiConstants.RequestUris.LOG_IN_USER
            ].user.subscription.type === 'free' && (
              <View style={UiGlobalStyles.Text.centerScreenMessageContainer}>
                <Text>
                  <Text style={UiGlobalStyles.Text.centerScreenMessage}>
                    You are on the Free plan (30% commission).{'\n\n'}For a
                    higher commission rate and more features, upgrade your
                    subscription through
                  </Text>
                  <Text
                    style={{
                      ...UiGlobalStyles.Text.link,
                      ...UiGlobalStyles.Text.centerScreenMessage,
                    }}
                    onPress={() => {
                      Linking.openURL(
                        'www.easyjobfill.com?username=' +
                          ReduxStore.getState().ejfRequestData[
                            RestApiConstants.RequestUris.LOG_IN_USER
                          ].user.name
                      );
                    }}
                  >
                    {' '}
                    www.easyjobfill.com
                  </Text>
                  <Text style={UiGlobalStyles.Text.centerScreenMessage}>.</Text>
                </Text>
              </View>
            )) || (
            <>
              {(selectedListObjectScreenSection.key ===
                SCREEN_SECTION_LIST_OBJECTS[2].key && (
                <>
                  {(typeof componentValuesUserFavoriteJobs === 'undefined' && (
                    <View
                      style={UiGlobalStyles.Text.centerScreenMessageContainer}
                    >
                      <Text
                        style={UiGlobalStyles.Text.centerScreenMessage}
                      ></Text>
                    </View>
                  )) || (
                    <>
                      {(componentValuesUserFavoriteJobs.length === 0 && (
                        <View
                          style={
                            UiGlobalStyles.Text.centerScreenMessageContainer
                          }
                        >
                          <Text style={UiGlobalStyles.Text.centerScreenMessage}>
                            No favorite jobs found.
                          </Text>
                          <Spacer
                            height={moderateScale(24, AppDimens.SCALE_FACTOR)}
                          />
                          <Text style={UiGlobalStyles.Text.centerScreenMessage}>
                            To add a favorite job, please long{'\n'}click on a
                            job.
                          </Text>
                        </View>
                      )) || (
                        <ScrollView
                          keyboardShouldPersistTaps={'handled'}
                          contentContainerStyle={AppStyles.Screen.flex1}
                        >
                          {componentValuesUserFavoriteJobs.map((item) => {
                            return (
                              <View key={item.id}>
                                <ListItem listItemObject={item} />
                                <View
                                  style={UiGlobalStyles.List.itemSeparator}
                                />
                              </View>
                            );
                          })}
                        </ScrollView>
                      )}
                    </>
                  )}
                </>
              )) || (
                <>
                  {(typeof componentValuesJobs === 'undefined' && (
                    <View
                      style={UiGlobalStyles.Text.centerScreenMessageContainer}
                    >
                      <Text
                        style={UiGlobalStyles.Text.centerScreenMessage}
                      ></Text>
                    </View>
                  )) || (
                    <>
                      {(componentValuesJobs.length === 0 && (
                        <View
                          style={
                            UiGlobalStyles.Text.centerScreenMessageContainer
                          }
                        >
                          <Text style={UiGlobalStyles.Text.centerScreenMessage}>
                            No{' '}
                            {selectedListObjectScreenSection.label.toLowerCase()}{' '}
                            jobs found.
                          </Text>
                        </View>
                      )) || (
                        <ScrollView
                          keyboardShouldPersistTaps={'handled'}
                          contentContainerStyle={AppStyles.Screen.flex1}
                          refreshControl={
                            <RefreshControl
                              refreshing={statusIsRefreshingJobs}
                              onRefresh={() => {
                                setStatusIsRefreshingJobs(true);
                                setStateJobsLastRefreshedAt(Date.now());
                                (async () => {
                                  await ScreenUtils.componentMakeGetJobsForUserRequestAsync(
                                    onMakeGetJobsByCompanyIdRequestFinishedCallback
                                  );
                                  setStatusIsRefreshingJobs(false);
                                })();
                              }}
                            />
                          }
                        >
                          {componentValuesJobs.map((item) => {
                            return (
                              <View key={item.key}>
                                <ListItem listItemObject={item} />
                                <View
                                  style={UiGlobalStyles.List.itemSeparator}
                                />
                              </View>
                            );
                          })}
                        </ScrollView>
                      )}
                    </>
                  )}
                </>
              )}
            </>
          )}
        </>
      )}
      {selectedListObjectScreenSection.key ===
        SCREEN_SECTION_LIST_OBJECTS[0].key &&
        typeof ReduxStore.getState().ejfRequestData[
          RestApiConstants.RequestUris.LOG_IN_USER
        ].user !== 'undefined' &&
        (ReduxStore.getState().ejfRequestData[
          RestApiConstants.RequestUris.LOG_IN_USER
        ].user.accountType === 'employee' ||
          ReduxStore.getState().ejfRequestData[
            RestApiConstants.RequestUris.LOG_IN_USER
          ].user.accountType === 'searchFirm') && (
          <CircleFloatingButton
            iconName={'plus'}
            doesScreenHaveBottomNavigation={true}
            onPress={() => {
              openJobScreen(undefined, 'add');
            }}
          />
        )}
      <View style={AppStyles.Footer.borderLine} />
      <Footer
        data={[
          {
            key: SCREEN_SECTION_LIST_OBJECTS[0].key,
            label: SCREEN_SECTION_LIST_OBJECTS[0].label,
            activeAssetImageName: 'icActionFolderOpenGray',
            inactiveAssetImageName: 'icActionFolderOpenBlack',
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
              setUpComponentValuesJobs(SCREEN_SECTION_LIST_OBJECTS[0]);
            },
          },
          {
            key: SCREEN_SECTION_LIST_OBJECTS[1].key,
            label: SCREEN_SECTION_LIST_OBJECTS[1].label,
            activeAssetImageName: 'icActionFolderClosedGray',
            inactiveAssetImageName: 'icActionFolderClosedBlack',
            activeTextColor: AppColors.gray,
            inactiveTextColor: AppColors.black,
            isActive:
              selectedListObjectScreenSection.key ===
              SCREEN_SECTION_LIST_OBJECTS[1].key,
            onPress: () => {
              if (
                selectedListObjectScreenSection.key ===
                SCREEN_SECTION_LIST_OBJECTS[1].key
              ) {
                return;
              }

              setSelectedListObjectScreenSection(
                SCREEN_SECTION_LIST_OBJECTS[1]
              );
              setUpComponentValuesJobs(SCREEN_SECTION_LIST_OBJECTS[1]);
            },
          },
          {
            key: SCREEN_SECTION_LIST_OBJECTS[2].key,
            label: SCREEN_SECTION_LIST_OBJECTS[2].label,
            activeAssetImageName: 'icActionStarSolidGray',
            inactiveAssetImageName: 'icActionStarSolidBlack',
            activeTextColor: AppColors.gray,
            inactiveTextColor: AppColors.black,
            isActive:
              selectedListObjectScreenSection.key ===
              SCREEN_SECTION_LIST_OBJECTS[2].key,
            onPress: () => {
              if (
                selectedListObjectScreenSection.key ===
                SCREEN_SECTION_LIST_OBJECTS[2].key
              ) {
                return;
              }

              setSelectedListObjectScreenSection(
                SCREEN_SECTION_LIST_OBJECTS[2]
              );
              setUpComponentValuesJobs(SCREEN_SECTION_LIST_OBJECTS[2]);
            },
          },
        ]}
      />
    </View>
  );
};

export default HomeScreen;
