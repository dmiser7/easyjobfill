/*
* File:
*     main-navigation-stack.js
* 
* Description:
*     The app main navigation stack
*/

import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LogInScreen from '../platform/log-in-screen';
import AccountSettingsScreen from '../platform/account-settings-screen';
import AccountSettingsNavASChangePhoneNumberScreen from '../platform/account-settings-nav-as-change-phone-number-screen';
import AccountSettingsNavASChangeEmailAddressScreen from '../platform/account-settings-nav-as-change-email-address-screen';
import AccountSettingsNavASDeleteAccountScreen from '../platform/account-settings-nav-as-delete-account-screen';
import SignUpNameScreen from '../platform/sign-up-name-screen';
import SignUpCompanyInfoScreen from '../platform/sign-up-company-info-screen';
import SignUpAgreementScreen from '../platform/sign-up-agreement-screen';
import SignUpUsernameScreen from '../platform/sign-up-username-screen';
import ForgotPasswordPart1Screen from '../platform/forgot-password-part-1-screen';
import ForgotPasswordPart2Screen from '../platform/forgot-password-part-2-screen';
import ForgotPasswordPart3Screen from '../platform/forgot-password-part-3-screen';
import HomeScreen from '../platform/home-screen.js';
import JobScreen from '../platform/job-screen.js';
import JobScreenNavCandidateSummaryScreen from '../platform/job-screen-nav-candidate-summary-screen.js';
import JobScreenNavAddCandidateScreen from '../platform/job-screen-nav-add-candidate-screen.js';
import MessageThreadsScreen from '../platform/message-threads-screen.js';
import MessageThreadScreen from '../platform/message-thread-screen.js';
import MessagesNewMessageScreen from '../platform/messages-new-message-screen.js';
import PrivacyPolicyScreen from '../platform/privacy-policy-screen.js';

const Stack = createStackNavigator();
const defaultScreenOptions={
    gestureEnabled: false,
    headerStyle: {
        backgroundColor: '#101010',
    },
    headerTitleStyle: {
        fontWeight: 'bold',
    },
    headerTintColor: '#ffd700',
    headerBackTitleVisible: false,
}

const MainNavigationStack = (props) => {
    return (
        <NavigationContainer>
            <Stack.Navigator
                initialRouteName={props.initialRouteName}>
                <Stack.Screen
                    name='LogIn'
                    component={LogInScreen}
                    options={{
                        title: 'Log In',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='AccountSettings'
                    component={AccountSettingsScreen}
                    options={{
                        title: 'Account Settings',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='AccountSettingsNavASChangePhoneNumber'
                    component={AccountSettingsNavASChangePhoneNumberScreen}
                    options={{
                        title: 'Account Settings Change Phone Number',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='AccountSettingsNavASChangeEmailAddress'
                    component={AccountSettingsNavASChangeEmailAddressScreen}
                    options={{
                        title: 'Account Settings Change Phone Number',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='AccountSettingsNavASDeleteAccount'
                    component={AccountSettingsNavASDeleteAccountScreen}
                    options={{
                        title: 'Account Settings Delete Account',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='SignUpName'
                    component={SignUpNameScreen}
                    options={{
                        title: 'Sign Up Name',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='SignUpCompanyInfo'
                    component={SignUpCompanyInfoScreen}
                    options={{
                        title: 'Sign Up Company Info',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='SignUpAgreement'
                    component={SignUpAgreementScreen}
                    options={{
                        title: 'Sign Up Agreement',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='SignUpUsername'
                    component={SignUpUsernameScreen}
                    options={{
                        title: 'Sign Up Username',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='ForgotPasswordPart1'
                    component={ForgotPasswordPart1Screen}
                    options={{
                        title: 'Forgot Password Part 1',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='ForgotPasswordPart2'
                    component={ForgotPasswordPart2Screen}
                    options={{
                        title: 'Forgot Password Part 2',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='ForgotPasswordPart3'
                    component={ForgotPasswordPart3Screen}
                    options={{
                        title: 'Forgot Password Part 3',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='Home'
                    component={HomeScreen}
                    options={{
                        title: 'Home',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='Job'
                    component={JobScreen}
                    options={{
                        title: 'Job',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='JobScreenNavCandidateSummary'
                    component={JobScreenNavCandidateSummaryScreen}
                    options={{
                        title: 'Candidate',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='JobScreenNavAddCandidate'
                    component={JobScreenNavAddCandidateScreen}
                    options={{
                        title: 'Add Candidate',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='MessageThreads'
                    component={MessageThreadsScreen}
                    options={{
                        title: 'Message Threads',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='MessageThread'
                    component={MessageThreadScreen}
                    options={{
                        title: 'Message Thread',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='MessagesNewMessage'
                    component={MessagesNewMessageScreen}
                    options={{
                        title: 'Messages New Message',
                        headerShown: false,
                    }}
                />
                <Stack.Screen
                    name='PrivacyPolicy'
                    component={PrivacyPolicyScreen}
                    options={{
                        title: 'Privacy Policy',
                        headerShown: false,
                    }}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default MainNavigationStack;
