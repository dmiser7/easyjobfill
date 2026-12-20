/*
 * File:
 *     App.js
 * 
 * Description:
 *     easyJOBFILL React Native App entry point
 */

import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View, LogBox, Platform } from 'react-native';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context'
import { Provider } from 'react-redux';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { requestTrackingPermissionsAsync } from 'expo-tracking-transparency';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RegulationConstants } from './src/constants';
import AsyncStorageKeys from './src/database/async-storage-keys';
import ReduxStore from './src/database/redux-store';
import ReducerActions from './src/database/actions/reducer-actions';
import { RestApiConstants } from './src/rest-api';
import * as EjfApi from './src/rest-api/easyjobfill-api';
import MainNavigationStack from './src/navigation/main-navigation-stack';
import * as AppUtils from './src/utils/app-utils';
import { LocationUtils, Logger } from './src/utils';
import { AppColors } from './src/platform/constants/';
import AppStyles from './src/platform/constants/app-styles';
import { Button } from './src/platform/global';

const LOG_TAG = 'App.js';
const ENABLE_PUSH_NOTIFICATIONS = true;

Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
    }),
});

async function registerForPushNotificationsAsync() {
    let token;

    if (Platform.OS === 'android') {
        Notifications.setNotificationChannelAsync('default', {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
            lightColor: '#FF231F7C',
        });
    }

    if (ENABLE_PUSH_NOTIFICATIONS && Device.isDevice) {
        const { status: existingStatus } = await Notifications.getPermissionsAsync();
        let finalStatus = existingStatus;
        if (existingStatus !== 'granted') {
            const { status } = await Notifications.requestPermissionsAsync();
            finalStatus = status;
        }
        if (finalStatus !== 'granted') {
            alert('Failed to get push token for push notification!');
            return;
        }
        token = await Notifications.getExpoPushTokenAsync({
            //projectId: Constants.easConfig.projectId,
            projectId: Constants.expoConfig.extra.eas.projectId,
        });
        // token = await Notifications.getDevicePushTokenAsync({
        //     //projectId: Constants.easConfig.projectId,
        //     projectId: Constants.expoConfig.extra.eas.projectId,
        // });
    } else {
        alert('Must use physical device for Push Notifications');
    }
    return token.data;
}

export default function App() {
    const [navigationInitialRouteName, setNavigationInitialRouteName] = useState();
    const [expoPushToken, setExpoPushToken] = useState('');
    const [notification, setNotification] = useState(false);
    const notificationListener = useRef();
    const responseListener = useRef();

    useEffect(() => {
        setTimeout(async () => {
            const { status } = await requestTrackingPermissionsAsync();
            if (status === 'granted') {
                console.log('User data tracking permission granted.');
            }
        }, 700);

        // Need to add this to prevent the emulator from freezing on startup.
        if (ENABLE_PUSH_NOTIFICATIONS && Device.isDevice) {
            notificationListener.current = Notifications.addNotificationReceivedListener(notification => {
                setNotification(notification);
            });
            responseListener.current = Notifications.addNotificationResponseReceivedListener(response => {
                console.log(response);
            });
        }
        
        (async() => {
            if (ENABLE_PUSH_NOTIFICATIONS && Device.isDevice) {
                await registerForPushNotificationsAsync().then((token) => {
                    setExpoPushToken(token);
                    ReduxStore.dispatch(ReducerActions.AppState.Other.setExpoPushNotificationsToken(token));
                });
            }

            let logInReqsData = ReduxStore.getState().ejfRequestData[RestApiConstants.RequestUris.LOG_IN];
            let isUserLoggedIn = typeof logInReqsData !== 'undefined' && Object.keys(logInReqsData).length !== 0;
            let checkTokenExprTimerId;
            if (isUserLoggedIn) {
                if (AppUtils.isUserTokenExpired()) {
                    AppUtils.clearUserData();
                  
                    setNavigationInitialRouteName('Log In');
                } else {
                    setNavigationInitialRouteName('Home');
                }
            } else {
                setNavigationInitialRouteName('Log In');
          
                // Notes:
                //     Many React Native background task modules fail, so we're using a
                //     custom implementation. Note however that this means that the timer
                //     will not run if the app is in the background or the screen is turned
                //     off. It will start up again once the app is brought to the
                //     foreground.
                // 
                //     This has been disabled and should be removed in future git version
                //     updates. Instead of using a timer, we just check if the user needs
                //     to be logged out on each cscreen. This is significantly reduces
                //     possibility for errors.
                checkTokenExprTimerId = setInterval(() => {
                    let logInReqsData = ReduxStore.getState().ejfRequestData[
                            RestApiConstants.RequestUris.AUTHENTICATE];
                    let isUserLoggedIn = typeof logInReqsData !== 'undefined' && Object.keys(logInReqsData).length !== 0;
                if (isUserLoggedIn && AppUtils.isUserTokenExpired()) {
                       ReduxStore.dispatch(
                                ReducerActions.AppState.General.User.setDoesUserNeedToBeLoggedOut(
                                        true));
                    }
                }, RegulationConstants.USER_TOKEN_EXPIRATION_CHECK_INTERVAL_MS);
            }
        })();

        // Ignore logs created by errors in node modules.
        LogBox.ignoreLogs([
            'Expected style "borderWidth: 1" to contain units',
            'Node of type rule not supported as an inline style',
            "Animated: `useNativeDriver` was not specified. This is a required option and must be explicitly set to `true` or `false`",
            'Warning: componentWillReceiveProps has been renamed, and is not recommended for use.',
            'Warning: componentWillMount has been renamed, and is not recommended for use.',
            "Warning: Failed prop type: The prop `width` is marked as required",
            // Do not enable this; most of the time there is a workaround in the code.
            //'Encountered two children with the same key',
        ]);
        // Ignore logs that just aren't really that important.
        LogBox.ignoreLogs([
            'Setting a timer for a long period of time',
        ]);
        // Temporary
        LogBox.ignoreLogs([
            //'Invalid prop `value` of type `string`',
        ]);
        
        return () => {
            Notifications.removeNotificationSubscription(notificationListener.current);
            Notifications.removeNotificationSubscription(responseListener.current);
            
            if (typeof checkTokenExprTimerId !== 'undefined') {
                clearInterval(checkTokenExprTimerId);
            }
        }
    }, []);
  
    return (
        <Provider
            store={ReduxStore}>
            <SafeAreaProvider
                style={AppStyles.General.flex1}>
                <SafeAreaView
                    style={AppStyles.General.flex1}>
                    {
                        typeof navigationInitialRouteName !== 'undefined' && (
                            <>
                                <StatusBar
                                    barStyle='light-content'
                                    backgroundColor={AppColors.blue} />
                                <MainNavigationStack
                                    initialRouteName={navigationInitialRouteName}
                                />
                            </>
                        )
                    }
                </SafeAreaView>
            </SafeAreaProvider>
        </Provider>
    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
