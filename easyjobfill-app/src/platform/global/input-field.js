/*
* File:
*   input-field.js
* 
* Description:
*   The input field
*/

import * as React from 'react';
import {useEffect, useState} from 'react';
import {Alert, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import Voice from '@react-native-community/voice';
import {Logger} from '../../utils';
import {AppColors} from '../constants';
import Icon from './icon';
import Svgs from '../../../assets/svgs/svgs';
import Dimens from './dimens';
import Styles from './styles';
import Dialog from './dialog';

const LOG_TAG = 'input-field.js';

const InputField = (props) => {
    if (props.enableSpeechToText) {
        if (!props.onSpeechResults) {
            throw 'InputField: prop "onSpeechResults" required with prop' +
                    ' "enableSpeechToText".'
        }
    }
    const [showButtonDialog, setShowButtonDialog] = useState(false);
    
    useEffect(() => {
        if (props.enableSpeechToText) {
            Voice.onSpeechStart = (obje) => { };
            Voice.onSpeechEnd = (obje) => {
                setShowButtonDialog(false);
            };
            Voice.onSpeechError = (obje) => {
                setShowButtonDialog(false);
                // if (obje.error.message) {
                //   if (obje.error.message.includes('No match')) {
                //     Alert.alert('No matches found', 'Please try again.',
                //       [ { text: 'OK' } ],
                //       { cancelable: false }
                //     );
                //   }
                // }
            };
            Voice.onSpeechResults = (obje) => {
                // Note: onSpeechResults will not be called if speech recognition was
                //       canceled.
                (async () => {
                    props.onSpeechResults(obje.value);
                })();
            };
            Voice.onSpeechPartialResults = (obje) => { };
            Voice.onSpeechVolumeChanged = (obje) => { };
            return () => {
                Voice.destroy().then(Voice.removeAllListeners);
            };
        }
    }, []);
    
    let containerStyle = Styles.InputField.Parent.container;
    if (props.multiline) {
        containerStyle = Styles.InputField.Parent.multilineContainer;
    }
    return (
        <View>
            {
                showButtonDialog && (
                    <Dialog
                        type={'swap-button'}
                        buttonStyle={Styles.Dialog.RecordStartButton.container}
                        buttonTextStyle={Styles.Dialog.RecordStartButton.text}
                        swapButtonStyle={Styles.Dialog.RecordStopButton.container}
                        swapButtonTextStyle={Styles.Dialog.RecordStopButton.text}
                        buttonText={'Start'}
                        message={
                            'Please click the button below to start listening.\n\n' +
                                    'Note: This will overwrite your current note text.'
                        }
                        swapButtonText={'Stop'}
                        svgName={'IconMicrophoneGrey'}
                        swapButtonSvgName={'IconMicrophoneGrey'}
                        onPress={() => {
                            try {
                                Voice.start();
                            } catch (error) {
                                Logger(LOG_TAG, 'Failed to start voice recognition: ' + error);
                            }
                        }}
                        swapButtonOnPress={() => {
                            try {
                                Voice.stop();
                            } catch (error) {
                                Logger(LOG_TAG, 'Failed to stop voice recognition: ' + error);
                            }
                            setShowButtonDialog(false);
                        }}
                        showCancelXButtonOnPress={() => {
                            try {
                                Voice.destroy();
                            } catch (error) {
                                Logger(LOG_TAG, 'Failed to destroy voice recognition' +
                                        ' instance: ' + error);
                            }
                            setShowButtonDialog(false);
                        }}
                        noTransparentBackground={true}
                    />
                )
            }
            <View style={containerStyle}>
                <TextInput
                    {...props}
                    ref={props.componentRef}
                    style={
                        [
                            Styles.InputField.Text.main,
                            props.icon ? styles.iconPadding : undefined,
                            {
                                //paddingTop: props.multiline ? 6 : 0,
                            }
                        ]  
                    }
                    numberOfLines={props.numberOfLines ? props.numberOfLines : 1}>
                    {props.initialText}
                </TextInput>
                {
                    props.icon && (
                        <View
                            style={{
                                position: 'absolute',
                                right: 0,
                                padding: 16,
                            }}
                            onPress={props.onIconPress || undefined}
                            activeOpacity={0.65}>
                            <Icon
                                name={props.icon}
                            />
                        </View>
                    )
                }
                {
                    false && props.maxLength && (
                        <CharacterCount
                            valueCount={props.valueCount}
                            maxCharacters={props.maxLength}
                        />
                    )
                }
                {
                    props.enableSpeechToText && (
                        <TouchableOpacity
                            style={Styles.InputField.Button.container}
                            onPress={() => {
                                (async () => {
                                    let speechRocognitionServices =
                                            await Voice.getSpeechRecognitionServices();
                                    if (speechRocognitionServices.indexOf(
                                            'com.google.android.googlequicksearchbox') === -1) {
                                        Alert.alert('Missing Google Search App',
                                            'Please install the Google Search App to use' +
                                                    ' voice recognition.',
                                            [ { text: 'OK' } ],
                                            { cancelable: false }
                                        );
                                    } else {
                                    }
                                })();
                            }}>
                            <Svgs.IconMicrophoneGreySvg
                                width={Dimens.InputField.Button.Image.widthAndHeight}
                                height={Dimens.InputField.Button.Image.widthAndHeight}
                            />
                        </TouchableOpacity>
                    )
                }
            </View>
        </View>
    );
};

const CharacterCount = (props) => (
    <Text
        style={{
            position: 'absolute',
            bottom: 6,
            right: 8,
            fontSize: 11,
            fontWeight: '700',
            color: AppColors.lightGrey,
        }}>
        {props.valueCount}/{props.maxCharacters}
    </Text>
);

const styles = StyleSheet.create({
    iconPadding: {
        paddingRight: 56,
    },
});

// const InputContainer = styled.View`
//   position: relative;
//   justify-content: center;
//   height: 46px;
//   background-color: transparent;
//   border-color: ${AppColors.blue};
//   border-width: 1;
//   border-radius: 0px;

//   ::-placeholder {
//     color: rgba(${AppColors.lightGrey}, 0.65);
//   }

//   &:focus {
//     outline: none;
//   }
// `;

// const CharacterCountText = styled.Text`
// `;

export default InputField;
