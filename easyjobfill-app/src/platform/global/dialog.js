/*
 * File:
 *   dialog.js
 *
 * Description:
 *   The dialog; allows multiple types (text, list, button, etc.)
 *
 * Props:
 *   type (required): text, list or button
 *     list:
 *       data (required): An array of objects for the list. The objects can
 *                        include the following required keys: "key", "label",
 *                        onPress and the following optional keys: "svgName"
 *     button:
 *       buttonStyle (optional): The button's style
 *       buttonText (optional): The button's text
 *       buttonTextStyle (optional): The button's text style
 *     swap-button:
 *       (include all the props from "button)
 *       swapButtonOnPress (required): The swap button's on press function
 *       swapButtonStyle (optional): The swap button's style
 *       swapButtonText (optional): The swap button's text
 *       swapButtonTextStyle (optional): The swap button's text style
 *       swapButtonMessage (optional): The message to display above the swap
 *                                     button
 *       swapButtonSvgName (optional): The name of the SVG to display above the
 *                                     swap button; no SVG is used if not
 *                                     specified
 *   message (optional): A message
 *   svgName (optional): The name of the SVG to use; no SVG is used if not specified
 *   showCancelXButtonOnPress (optional): The on press function of the
 *                                        cancel X button; this will enable the
 *                                        cancel X button
 */

import * as React from 'react';
import { useState } from 'react';
import {
  FlatList,
  Image,
  Modal,
  PixelRatio,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { moderateScale } from 'react-native-size-matters';
import { AppColors, AppDimens } from '../constants';
import AppStyles from '../constants/app-styles';
import * as SvgConstants from '../../../assets/svgs/svgs';
import Svgs from '../../../assets/svgs/svgs';
import Dimens from './dimens';
import Styles from './styles';
import { Button, Spacer } from './';

const Dialog = (props) => {
  if (props.type) {
    switch (props.type) {
      case 'text':
        break;
      case 'list':
        if (!props.data) {
          throw 'Dialog: Dialog type "list" must contain prop "data".';
        }
        break;
      case 'button':
        break;
      case 'swap-button':
        if (!props.swapButtonOnPress) {
          throw (
            'Dialog: Prop "swapButtonOnPress" required with type' +
            ' "swapButtonStyle".'
          );
        }
        break;
      case 'picture':
        if (!props.uri) {
          throw 'Dialog: Prop "uri" required with type "picture".';
        }
        if (!props.showCancelXButtonOnPress) {
          throw (
            'Dialog: Prop "showCancelXButtonOnPress" required with type' +
            ' "picture".'
          );
        }
        break;
      default:
        throw 'Dialog: Invalid value for prop "type": "' + props.type + '".';
    }
  } else {
    throw 'Dialog: Props must contain key "type".';
  }

  const [containerAdditionalHeight, setContainerAdditionalHeight] = useState(0);
  const [showSwapButton, setShowSwapButton] = useState(false);

  function renderInnerView(type) {
    switch (type) {
      case 'text':
        return <View />;
      case 'list':
        return (
          <FlatList
            keyboardShouldPersistTaps={'handled'}
            style={[AppStyles.General.flex1, AppStyles.General.stretchSelf]}
            data={props.data}
            renderItem={({ item }) => <ListItem listItemObject={item} />}
            ItemSeparatorComponent={() => (
              <View style={Styles.List.itemSeparator} />
            )}
            keyExtractor={(listItemObject) => listItemObject.key}
          />
        );
      case 'button':
        let butnStyle = Styles.Button.container;
        if (props.buttonStyle) {
          butnStyle = props.buttonStyle;
        }
        let contAdtnHeight = 0;
        if (props.message) {
          contAdtnHeight = PixelRatio.getPixelSizeForLayoutSize(32);
        }
        return (
          <>
            <Spacer height={1} />
            <Button
              style={butnStyle}
              title={props.buttonText}
              onLayout={(event) => {
                contAdtnHeight += event.nativeEvent.layout.height;
                setContainerAdditionalHeight(contAdtnHeight);
              }}
              onPress={() => {
                if (props.swapButtonStyle) {
                  setShowSwapButton(true);
                }

                props.onPress();
              }}
            />
          </>
        );
      case 'swap-button':
        butnStyle = Styles.Button.container;
        let swapButnStyle = Styles.Button.container;
        if (props.buttonStyle) {
          butnStyle = props.buttonStyle;
        }
        if (props.swapButtonStyle) {
          swapButnStyle = props.swapButtonStyle;
        }
        contAdtnHeight = 0;
        if (showSwapButton) {
          if (props.swapButtonMessage) {
            contAdtnHeight = PixelRatio.getPixelSizeForLayoutSize(32);
          }
        } else {
          if (props.message) {
            contAdtnHeight = PixelRatio.getPixelSizeForLayoutSize(32);
          }
        }
        return (
          <>
            {(showSwapButton && (
              <Button
                style={swapButnStyle}
                title={props.swapButtonText}
                titleStyle={props.swapButtonTextStyle}
                onLayout={(event) => {
                  contAdtnHeight += event.nativeEvent.layout.height;
                  setContainerAdditionalHeight(
                    moderateScale(contAdtnHeight, AppDimens.SCALE_FACTOR)
                  );
                }}
                onPress={props.swapButtonOnPress}
              />
            )) || (
              <Button
                style={butnStyle}
                title={props.buttonText}
                titleStyle={props.buttonTextStyle}
                onLayout={(event) => {
                  contAdtnHeight += event.nativeEvent.layout.height;
                  setContainerAdditionalHeight(
                    moderateScale(contAdtnHeight, AppDimens.SCALE_FACTOR)
                  );
                }}
                onPress={() => {
                  setShowSwapButton(true);
                  props.onPress();
                }}
              />
            )}
          </>
        );
      case 'picture':
        return (
          <Image
            style={Styles.Dialog.Image.container}
            source={{
              //uri: 'data:image/png;base64,' + props.uri
              uri: props.uri,
            }}
            resizeMode={'contain'}
          />
        );
    }
  }

  let mesg = props.message;
  let Svg;
  if (showSwapButton) {
    if (props.swapButtonMessage) {
      mesg = props.swapButtonMessage;
    }
    if (props.swapButtonSvgName) {
      Svg = SvgConstants.SvgNames[props.swapButtonSvgName];
    }
  } else {
    if (props.svgName) {
      Svg = SvgConstants.SvgNames[props.svgName];
    }
  }

  let contCont = Styles.Dialog.Content.container;
  let doesContentNeedToBePadded = true;
  if (props.svgName) {
    contCont = Styles.Dialog.Content.tallContainer;
  } else {
    switch (props.type) {
      case 'text':
        break;
      case 'list':
        doesContentNeedToBePadded = false;
        break;
      case 'button':
        contCont = Styles.Dialog.Content.smallContainer;
        break;
      case 'picture':
        contCont = Styles.Dialog.Content.squareContainer;
        break;
    }
  }

  let contContPadng = 0;
  let contContAlignItems;
  let contContJustCont;
  if (doesContentNeedToBePadded) {
    contContPadng = Dimens.Dialog.Content.Container.padding;
    switch (props.type) {
      default:
        contContPadng = Dimens.Dialog.Content.Container.padding * 0.85;
        contContAlignItems = 'center';
        contContJustCont = 'center';
        break;
    }
  }

  const componentStyles = StyleSheet.create({
    mainContainer: {
      position: 'absolute',
      width: 10000,
      height: 10000,
      zIndex: 1,
      backgroundColor: props.noTransparentBackground
        ? undefined
        : AppColors.transparentBackgroundGrey,
    },
    contentContainer: {
      padding: contContPadng,
      alignItems: contContAlignItems,
      justifyContent: contContJustCont,
    },
  });

  return (
    <View style={componentStyles.mainContainer}>
      <Modal
        animationType='none'
        onRequestClose={() => {
          // no warning
        }}
        visible={true}
        transparent={true}
      >
        <View
          style={[
            contCont,
            {
              height: contCont.height + containerAdditionalHeight,
            },
          ]}
        >
          <View
            style={[AppStyles.General.flex1, AppStyles.General.stretchSelf]}
            onStartShouldSetResponder={() => true}
          >
            <View
              style={[
                AppStyles.General.flex1,
                AppStyles.General.stretchSelf,
                AppStyles.General.centerHorizontal,
                AppStyles.General.centerVertical,
                AppStyles.General.spaceBetween,
                componentStyles.contentContainer,
              ]}
            >
              {typeof props.showCancelXButtonOnPress !== 'undefined' && (
                <TouchableOpacity
                  style={Styles.Dialog.CancelButton.container}
                  onPress={props.showCancelXButtonOnPress}
                >
                  <Svgs.IconXGreySvg
                    width={Dimens.Dialog.CancelButton.Container.widthAndHeight}
                    height={Dimens.Dialog.CancelButton.Container.widthAndHeight}
                  />
                </TouchableOpacity>
              )}
              {typeof Svg !== 'undefined' && (
                <>
                  <Svg
                    width={Dimens.Dialog.Image.Container.widthAndHeight}
                    height={Dimens.Dialog.Image.Container.widthAndHeight}
                  />
                  <Spacer
                    height={Dimens.Dialog.General.itemsSeparationMargin}
                  />
                </>
              )}
              {mesg && (
                <>
                  <Text style={Styles.Text.label}>{mesg}</Text>
                  <Spacer
                    height={Dimens.Dialog.General.itemsSeparationMargin}
                  />
                </>
              )}
              {renderInnerView(props.type)}
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const ListItem = ({ listItemObject }) => {
  if (!listItemObject.key || !listItemObject.label || !listItemObject.onPress) {
    throw (
      'Dialog: Objects of array of prop "data" must contain the following' +
      ' keys: key, label and onPress.'
    );
  }
  const Svg = SvgConstants.SvgNames[listItemObject.svgName];

  return (
    <TouchableOpacity
      style={[
        AppStyles.General.centerHorizontal,
        Styles.ListDialogItem.contentContainer,
      ]}
      onPress={listItemObject.onPress}
    >
      <View style={AppStyles.General.horizontalLayout}>
        {typeof Svg !== 'undefined' && (
          <Svg
            width={Dimens.ListDialogItem.iconWidthAndHeight}
            height={Dimens.ListDialogItem.iconWidthAndHeight}
          />
        )}
        <Text style={Styles.ListDialogItem.text}>{listItemObject.label}</Text>
      </View>
    </TouchableOpacity>
  );
};

export default Dialog;
