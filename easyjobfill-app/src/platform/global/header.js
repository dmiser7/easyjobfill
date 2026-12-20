/*
* File:
*   header.js
* 
* Description:
*   The header
*/

import * as React from 'react';
import { useEffect, useState } from 'react';
import { Alert, Dimensions, Image, Platform, Text, TouchableOpacity, View } from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import {useSelector} from 'react-redux';
import AssetImages from '../../../assets/images';
import ReducerActions from '../../database/actions/reducer-actions';
import ReduxStore from '../../database/redux-store';
import { RestApiConstants } from '../../rest-api';
import { Logger, StringUtils } from '../../utils';
import AppDimens from '../constants/app-dimens';
import AppStyles from '../constants/app-styles';
import Svgs from '../../../assets/svgs/svgs';
import { Spacer } from './';

const LOG_TAG = 'header.js';

/**
* The header
* @param {Object} props Should contain the following:
*                         -The component's props
*                         -title
*                         -setConfigShowSettingsDialog
* 
*/
const Header = (props) => {
    if (typeof props.setConfigShowSettingsDialog === 'undefined') {
        Logger.error(LOG_TAG, 'Props must contain key "setConfigShowSettingsDialog".');
    }
    
    const storeEjfRequestDataState = useSelector((state) => (state.ejfRequestData));
    const storeEjfRequestMetadataState = useSelector((state) => (state.ejfRequestMetadata));
    const [centerTextOffset, setCenterTextOffset] = useState(0);
    const [centerTextOffsetInitializer, setCenterTextOffsetInitializer] = useState(0);
    // const [reduxStoreNumUnreadMessages, setReduxStoreNumUnreadMessages] = useState(0);
    
    // useEffect(() => {
    //     setReduxStoreNumUnreadMessages(ReduxStore.getState().appState.messages.numUnreadMessages);
    // }, [ReduxStore.getState().appState.messages.wereMessagesRead]);

    let reduxStoreNumUnreadMessages = ReduxStore.getState().appState.messages.numUnreadMessages;
    // We need a second Redux store variable for checking if all the messages were read because
    // for some reason numUnreadMessages returns to its original value here, causing the old
    // num unread messages value to show in the mail icon.
    // if (ReduxStore.getState().appState.messages.wereMessagesRead) {
    //     reduxStoreNumUnreadMessages = 0;
    // }
    
    // Even though we set the right spacer width dynamically based on the view,
    // the center text is adjusted about one second after the view has been shown.
    // To minimize the amount it moves, we set an initial right spacer width.
    // The higher, the more to the right the center text will be.
    let initialCenterTextOffset = 0;
    if (props.hideLeftImage && props.hideRightImage) {
        initialCenterTextOffset = 0;
    } if (props.hideRightImage) {
        initialCenterTextOffset = -34;
    } else {
        // For some reason the center text on the Home screen is not getting perfectly
        // centered like the other screens. (This could be because of the logo.) For
        // this reason, we need to manually adjust it.
        if (props.title === 'My Jobs') {
            initialCenterTextOffset = moderateScale(40, AppDimens.SCALE_FACTOR);
        } else if (props.title === 'Job') {
            initialCenterTextOffset = moderateScale(0, AppDimens.SCALE_FACTOR);
        }
    }

    // Note: This has been disabled as it causes the center text of a few screens
    //       to become off center.
    // if (props.backButtonName) {
    //   if (ScreenUtils.IS_REGULAR_SCREEN) {
    //     if (ScreenUtils.IS_LARGE_SCREEN) {
    //       if (ScreenUtils.IS_LARGE_2_SCREEN) {
    //         initialCenterTextOffset = 142;
    //       } else {
    //         initialCenterTextOffset = 92;
    //       }
    //     } else {
    //       initialCenterTextOffset = 58;
    //     }
    //   } else {
    //     if (ScreenUtils.IS_SMALL_SCREEN) {
    //       if (ScreenUtils.IS_SMALL_2_SCREEN) {
    //         initialCenterTextOffset = 4;
    //       } else {
    //         initialCenterTextOffset = 4;
    //       }
    //     } else {
    //         initialCenterTextOffset = 4;
    //     }
    //   }
    // } else {
    //   if (ScreenUtils.IS_REGULAR_SCREEN) {
    //     if (ScreenUtils.IS_LARGE_SCREEN) {
    //       if (ScreenUtils.IS_LARGE_2_SCREEN) {
    //         initialCenterTextOffset = 10;
    //       } else {
    //         initialCenterTextOffset = 4;
    //       }
    //     } else {
    //       initialCenterTextOffset = 0;
    //     }
    //   } else {
    //     if (ScreenUtils.IS_SMALL_SCREEN) {
    //       if (ScreenUtils.IS_SMALL_2_SCREEN) {
    //         initialCenterTextOffset = 10;
    //       } else {
    //         initialCenterTextOffset = 10;
    //       }
    //     } else {
    //         initialCenterTextOffset = 10;
    //     }
    //   }
    // }
    
    /**
    * Center the center text view.
    * @param {Object} onLayoutEvent The on layout event
    */
    function centerTextView(onLayoutEvent) {
        let screenWidth = Dimensions.get('window').width;
        let screenCenter = screenWidth / 2;
        let viewHalfWidth = onLayoutEvent.nativeEvent.layout.width / 2;
        let correctStartX = screenCenter - viewHalfWidth;
        let currStartXCorcStartXDelta = onLayoutEvent.nativeEvent.layout.x - correctStartX;
        if (centerTextOffsetInitializer === 0) {
            setCenterTextOffsetInitializer(1);
            
            let offset;
            if (currStartXCorcStartXDelta >= 0) {
                offset = initialCenterTextOffset;
            } else {
                offset = initialCenterTextOffset * -1;
            }
            let finalOffset = ( currStartXCorcStartXDelta * 2 ) + offset;
            setCenterTextOffset(finalOffset);
        }
    }
    
    // let logInReqsData = storeEjfRequestDataState[RestApiConstants.RequestUris.LOG_IN_USER];
    // let userIntls = '';
    // // Note: The authentication request data will be empty if the user has been
    // //       logged out due to an expired token.
    // if (Object.keys(logInReqsData).length !== 0) {
    //     userIntls = StringUtils.getFirstLetterOfEachWord('A test');
    //     if (userIntls.length > 1) {
    //         userIntls = userIntls.substring(0, 1);
    //     }
    // }
    
    // It would be better to set this boolean using useState and within a
    // useEffect, however, since useEffect runs after the screen has been
    // rendered, it won't work. This is because we dynamicaly set the header's
    // center text position and need to get the final position of all views after
    // all views have been rendered.
    let wasAuthReqsSucsfl = false;
    for (let key in storeEjfRequestMetadataState) {
        if (key.startsWith(RestApiConstants.RequestUris.LOG_IN_USER)) {
            wasAuthReqsSucsfl = storeEjfRequestMetadataState[key].wasSuccessful;
        }
    }
    
    return (
        <View>
            <View
                style={AppStyles.Header.horizontalLayoutContainer}>
                { !props.hideLeftImage && (
                    <>
                        {
                            props.enableBackButton && (
                                <TouchableOpacity
                                    style={AppStyles.Header.backButtonContainer}
                                    onPress={() => {
                                        if (props.enableBackButtonConfirmation) {
                                            Alert.alert(null, 'Are you sure you want to exit?',
                                                [
                                                    { text: 'Cancel' },
                                                    { text: 'Exit', onPress: () => {
                                                        props.navigation.goBack(null);
                                                    } },
                                                ],
                                                { cancelable: true }
                                            );
                                        } else {
                                            if (props.enableBackButtonOnPress) {
                                                props.enableBackButtonOnPress();
                                            } else {
                                                props.navigation.goBack(null);
                                            }
                                        }
                                    }}>
                                    <Image
                                        style={AppStyles.Header.leftImage}
                                        resizeMode={'stretch'}
                                        source={AssetImages.icActionArrowLeftWhite}
                                    />
                                </TouchableOpacity>
                            ) || (
                                <TouchableOpacity
                                    onPress={() => {
                                        props.setConfigShowSettingsDialog(true);
                                    }}>
                                    <Image
                                        style={AppStyles.Header.appLogoImage}
                                        resizeMode={'stretch'}
                                        source={AssetImages.easyjobfillTextWhite}
                                    />
                                </TouchableOpacity>
                            )
                        }
                    </>
                )}
                <Spacer
                    width={
                        centerTextOffset < 0 ? centerTextOffset :
                                initialCenterTextOffset < 0 ? initialCenterTextOffset : 0
                    }
                />
                <Text
                    onLayout={(event) => {
                        centerTextView(event)
                    }}
                    style={AppStyles.Header.centerText}>
                    {props.title}
                </Text>
                <Spacer
                    width={
                        centerTextOffset > 0 ? centerTextOffset : initialCenterTextOffset > 0 ? initialCenterTextOffset : 0
                    }
                />
                {
                    !props.hideRightImage && (
                        <TouchableOpacity
                            style={AppStyles.Header.newMessagesCounterContainer}
                            onPress={() => {
                                props.navigation.navigate('MessageThreads');
                            }}>
                            <Image
                                style={AppStyles.Header.rightImage}
                                resizeMode={'contain'}
                                source={AssetImages.icActionMailWhite}
                            />
                            {
                                reduxStoreNumUnreadMessages > 0 && (
                                    <View style={[
                                        AppStyles.Header.newMessagesCounterTextContainer,
                                        {
                                            right: reduxStoreNumUnreadMessages >= 10 ?
                                                    moderateScale(13.8, AppDimens.SCALE_FACTOR) : moderateScale(18.8, AppDimens.SCALE_FACTOR)
                                        }
                                    ]}>
                                        <Text
                                            style={AppStyles.Header.newMessagesCounterText}>
                                            {reduxStoreNumUnreadMessages}
                                        </Text>
                                    </View>
                                )
                            }
                        </TouchableOpacity>
                    )
                }
            </View>
            {
                props.showBluetoothEnabledBanner && (
                    <View
                        style={AppStyles.Header.bannerContainer}>
                        <Text
                            style={AppStyles.Header.bannerText}>
                            Bluetooth automatic unloading enabled.
                        </Text>
                    </View>
                )
            }
            {
                props.showSyncDataStorageActionsSavedBanner && (
                    <TouchableOpacity
                        style={AppStyles.Header.bannerContainer}
                        onPress={() => {
                            props.navigation.navigate('SyncDataStorageActions', {
                                jobShiftId: props.jobShiftId,
                            });
                        }}>
                        <Text
                            style={AppStyles.Header.bannerText}>
                            Sync Data Storage - Actions cached
                        </Text>
                    </TouchableOpacity>
                )
            }
        </View>
    )
};

export default Header;
