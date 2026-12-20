/*
* File:
*   styles.js
* 
* Description:
*   Style constants for the widgets
*/

import { moderateScale } from 'react-native-size-matters';
import { StyleSheet } from 'react-native';
import { AppColors, AppDimens } from '../constants';
import StylesContainer from './styles-container';
import Dimens from './dimens';

export default {
    
    InputField: {
    
        Button: StyleSheet.create({
            
            container: StylesContainer.InputField.Button.container,
            
        }),
    
        Parent: StyleSheet.create({
        
            container: StylesContainer.InputField.Parent.container,
            multilineContainer: StylesContainer.InputField.Parent.multilineContainer,
        
        }),
    
        Text: StyleSheet.create({
            
            main: StylesContainer.InputField.Text.main,
            header: StylesContainer.InputField.Text.header,
            
        }),
        
    },

    Text: StyleSheet.create({
        
        header: StylesContainer.Text.header,
        general: StylesContainer.Text.general,
        label: StylesContainer.Text.label,
        fieldMetadataLabel: StylesContainer.Text.fieldMetadataLabel,
        value: StylesContainer.Text.value,
        whiteLabel: StylesContainer.Text.whiteLabel,
        linkGeneral: StylesContainer.Text.linkGeneral,
        link: StylesContainer.Text.link,
        linkContainer: StylesContainer.Text.linkContainer,
        centerScreenMessageContainer: StylesContainer.Text.centerScreenMessageContainer,
        centerScreenMessage: StylesContainer.Text.centerScreenMessage,
        light: StylesContainer.Text.light,
        
    }),
    
    Button: StyleSheet.create({
        
        container: StylesContainer.Button.container,
        text: StylesContainer.Button.text,
        
    }),
    
    ButtonDarkBlue: StyleSheet.create({
        
        container: StylesContainer.ButtonDarkBlue.container,
        text: StylesContainer.ButtonDarkBlue.text,
        
    }),
    
    ButtonGrey: StyleSheet.create({
        
        container: StylesContainer.ButtonGrey.container,
        text: StylesContainer.ButtonGrey.text,
        
    }),
    
    ButtonRed: StyleSheet.create({
        
        container: StylesContainer.ButtonRed.container,
        text: StylesContainer.ButtonRed.text,
        
    }),
    
    ButtonTransparent: StyleSheet.create({
        
        container: StylesContainer.ButtonTransparent.container,
        text: StylesContainer.ButtonTransparent.text,
        
    }),
    
    CircleFloatingButton: StyleSheet.create({
        
        container: {
            position: 'absolute', 
            width: Dimens.CircleFloatingButton.Container.widthAndHeight,
            height: Dimens.CircleFloatingButton.Container.widthAndHeight,
            bottom: moderateScale(35, AppDimens.SCALE_FACTOR),           
            right: moderateScale(35, AppDimens.SCALE_FACTOR),
            alignItems: 'center',
            justifyContent:'center',
            borderWidth: 0,
            borderRadius: 100,
            borderColor: AppColors.black,
            backgroundColor: AppColors.blue,
        },
        containerForScreenWithBottomNavigation: {
            position: 'absolute', 
            width: Dimens.CircleFloatingButton.Container.widthAndHeight,
            height: Dimens.CircleFloatingButton.Container.widthAndHeight,
            bottom: moderateScale(77, AppDimens.SCALE_FACTOR),           
            right: moderateScale(26, AppDimens.SCALE_FACTOR),
            alignItems: 'center',
            justifyContent:'center',
            borderWidth: 0,
            borderRadius: 100,
            borderColor: AppColors.black,
            backgroundColor: AppColors.blue,
        },
        
    }),
    
    SmallImageButton: StyleSheet.create({
        
        container: StylesContainer.SmallImageButton.container,
        
    }),
    
    MediumImageButton: StyleSheet.create({
        
        container: StylesContainer.MediumImageButton.container,
        containerSmallPadding: StylesContainer.MediumImageButton.containerSmallPadding,
        
    }),
    
    LargeImageButton: StyleSheet.create({
        
        container: StylesContainer.LargeImageButton.container,
        containerLargePadding: StylesContainer.LargeImageButton.containerLargePadding,
        
    }),
    
    Checkbox: StyleSheet.create({
        
        text: StylesContainer.Checkbox.text,
        
    }),
    
    Dialog: {
    
        CancelButton: StyleSheet.create({
            
            container: StylesContainer.Dialog.CancelButton.container,
        
        }),
    
        Content: StyleSheet.create({
            
            container: StylesContainer.Dialog.Content.container,
            smallContainer: StylesContainer.Dialog.Content.smallContainer,
            tallContainer: StylesContainer.Dialog.Content.tallContainer,
            squareContainer: StylesContainer.Dialog.Content.squareContainer,
        
        }),
    
        Image: StyleSheet.create({
            
            container: StylesContainer.Dialog.Image.container,
        
        }),
    
        RecordStartButton: StyleSheet.create({
            
            container: StylesContainer.Dialog.RecordStartButton.container,
            text: StylesContainer.Dialog.RecordStartButton.text,
        
        }),
    
        RecordStopButton: StyleSheet.create({
            
            container: StylesContainer.Dialog.RecordStopButton.container,
            text: StylesContainer.Dialog.RecordStopButton.text,
        
        }),
        
    },
    
    Dropdown: StyleSheet.create({
        
        container: StylesContainer.Dropdown.container,
        contentContainer: StylesContainer.Dropdown.contentContainer,
        text: StylesContainer.Dropdown.text,
        leftIcon: StylesContainer.Dropdown.leftIcon,
        rightIcon: StylesContainer.Dropdown.rightIcon,
        
    }),
    
    DropdownItem: StyleSheet.create({
        
        container: StylesContainer.DropdownItem.container,
        text: StylesContainer.DropdownItem.text,
        
    }),
    
    List: StyleSheet.create({
        
        itemSeparator: StylesContainer.List.itemSeparator,
        
    }),
    
    ListItem: StyleSheet.create({
        
        container: StylesContainer.ListItem.container,
        containerLargePadding: StylesContainer.ListItem.containerLargePadding,
        
    }),
    
    ListSectionItem: StyleSheet.create({
        
        container: StylesContainer.ListSectionItem.container,
        containerLargePaddingTop: StylesContainer.ListSectionItem.containerLargePaddingTop,
        
    }),
    
    ListDialogItem: StyleSheet.create({
        
        contentContainer: StylesContainer.ListDialogItem.contentContainer,
        text: StylesContainer.ListDialogItem.text,
        
    }),
    
    Slider: StyleSheet.create({
        
        Slider: StylesContainer.Slider.container,
        
    }),
    
    Switch: StyleSheet.create({
        
        contentContainer: StylesContainer.Switch.contentContainer,
        parentContainer: StylesContainer.Switch.parentContainer,
        
    }),
    
    CircleLoadingBar: StyleSheet.create({
        
        container: StylesContainer.CircleLoadingBar.container,
        innerCircle: StylesContainer.CircleLoadingBar.innerCircle,
        text: StylesContainer.CircleLoadingBar.text,
        subtitleText: StylesContainer.CircleLoadingBar.subtitleText,
        
    }),
    
}
