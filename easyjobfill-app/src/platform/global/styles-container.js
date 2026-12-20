/*
* File:
*   styles-container.js
* 
* Description:
*   Styles container for the widgets
*/

import { moderateScale } from 'react-native-size-matters';
import { AppColors, AppDimens } from '../constants';
import * as AppStyles from '../constants/app-styles';
import Dimens from './dimens';

const SCALE_FACTOR = AppDimens.SCALE_FACTOR;

const WIDGET_TEXT_MAIN_FONT_SIZE = moderateScale(14, SCALE_FACTOR);
const CONTENT_TEXT_MAIN_FONT_SIZE = moderateScale(17, SCALE_FACTOR);

const WIDGETS_S_DIALOG_S_CONTENT_CONTAINER_O_BASE = {
    alignSelf: 'center',
    alignItems: 'center',
    backgroundColor: AppColors.white,
    borderWidth: 1,
    borderRadius: 8,
    borderColor: AppColors.darkWhite,
}
const WIDGETS_S_BUTTON_S_CONTAINER_O_BASE = {
    width: Dimens.Button.width,
    height: Dimens.Button.height,
    padding: Dimens.Button.padding,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: Dimens.Button.borderRadius,
    backgroundColor: AppColors.blue,
}
const WIDGETS_S_BUTTON_S_TEXT_O_MAIN = {
    fontSize: Dimens.Button.textFontSize,
    color: AppColors.white,
}

export default {

    InputField: {

        Parent: {
        
            container: {
                position: 'relative',
                justifyContent: 'center',
                height: Dimens.InputField.Parent.Container.height,
                marginTop: Dimens.InputField.Parent.Container.marginTop,
                backgroundColor: 'transparent',
                borderColor: AppColors.blue,
                borderWidth: 1,
                borderRadius: 0,
            },
            multilineContainer: {
                position: 'relative',
                justifyContent: 'center',
                height: Dimens.InputField.Parent.MultilineContainer.height,
                marginTop: Dimens.InputField.Parent.Container.marginTop,
                backgroundColor: 'transparent',
                borderColor: AppColors.blue,
                borderWidth: 1,
                borderRadius: 0,
            },
        
        },

        Text: {
            
            main: {
                position: 'absolute',
                top: Dimens.InputField.Text.Main.top,
                right: 0,
                bottom: Dimens.InputField.Text.Main.bottom,
                left: 0, // This is important to prevent text wrapping.
                fontSize: Dimens.InputField.Text.Main.fontSize,
                fontWeight: 'bold',
                color: '#000',
                paddingTop: 0,
                paddingLeft: 8,
                borderWidth: 0,
            },
            header: {
                fontSize: Dimens.InputField.Text.Header.fontSize,
                fontWeight: '300',
                color: AppColors.gray,
            },
            
        },

        Button: {
        
            container: {
                position: 'absolute',
                bottom: 0,
                right: 0,
                padding: Dimens.InputField.Button.Container.padding
            },
        
        },
        
    },

    Text: {
        
        header: {
            fontSize: moderateScale(15, SCALE_FACTOR),
            fontWeight: '500',
            color: AppColors.black,
        },
        general: {
            fontSize: WIDGET_TEXT_MAIN_FONT_SIZE,
            color: AppColors.black,
        },
        label: {
            fontSize: WIDGET_TEXT_MAIN_FONT_SIZE,
            fontWeight: 'bold',
        },
        fieldMetadataLabel: {
            fontSize: moderateScale(15, AppDimens.SCALE_FACTOR),
            fontWeight: 'normal',
            color: AppColors.gray,
        },
        value: {
            fontSize: CONTENT_TEXT_MAIN_FONT_SIZE,
            marginTop: moderateScale(4, AppDimens.SCALE_FACTOR),
        },
        whiteLabel: {
            fontSize: Dimens.Text.labelFontSize,
            fontWeight: 'bold',
            color: AppColors.white,
        },
        linkGeneral: {
            fontSize: WIDGET_TEXT_MAIN_FONT_SIZE,
            fontWeight: '400',
            color: AppColors.blue,
        },
        link: {
            fontSize: Dimens.Text.linkFontSize,
            fontWeight: '400',
            color: AppColors.blue,
        },
        linkContainer: {
            paddingRight: Dimens.Text.linkContainerPaddingHorizontal,
            paddingVertical: Dimens.Text.linkContainerPaddingVertical,
        },
        centerScreenMessageContainer: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            padding: AppDimens.Screen.Container.padding,
            paddingBottom: 20,
        },
        centerScreenMessage: {
            fontSize: Dimens.Text.centerScreenMessageFontSize,
            fontWeight: 'bold',
        },
        light: {
            fontWeight: '100',
            color: AppColors.lightGrey,
        },
        
    },

    Button: {
        
        container: {
            ...WIDGETS_S_BUTTON_S_CONTAINER_O_BASE,
        },
        text: {
            ...WIDGETS_S_BUTTON_S_TEXT_O_MAIN,
        },
        
    },

    ButtonDarkBlue: {
        
        container: {
            ...WIDGETS_S_BUTTON_S_CONTAINER_O_BASE,
            backgroundColor: AppColors.darkBlue,
        },
        text: {
            ...WIDGETS_S_BUTTON_S_TEXT_O_MAIN,
        },
        
    },

    ButtonGrey: {
        
        container: {
            ...WIDGETS_S_BUTTON_S_CONTAINER_O_BASE,
            backgroundColor: AppColors.gray,
        },
        text: {
            ...WIDGETS_S_BUTTON_S_TEXT_O_MAIN,
        },
        
    },

    ButtonRed: {
        
        container: {
            ...WIDGETS_S_BUTTON_S_CONTAINER_O_BASE,
            backgroundColor: AppColors.darkRed,
        },
        text: {
            ...WIDGETS_S_BUTTON_S_TEXT_O_MAIN,
        },
        
    },

    ButtonTransparent: {
        
        container: {
            ...WIDGETS_S_BUTTON_S_CONTAINER_O_BASE,
            backgroundColor: 'transparent',
            borderWidth: Dimens.ButtonTransparent.borderWidth,
            borderColor: AppColors.blue,
        },
        text: {
            ...WIDGETS_S_BUTTON_S_TEXT_O_MAIN,
            color: AppColors.blue,
        },
        
    },

    CircleFloatingButton: {
        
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
        
    },
    
    SmallImageButton: {
        
        container: {
            padding: Dimens.SmallImageButton.Container.padding,
        },
        
    },
    
    MediumImageButton: {
        
        container: {
            padding: Dimens.MediumImageButton.Container.padding,
        },
        containerSmallPadding: {
            padding: Dimens.MediumImageButton.Container.smallPadding,
        },
        
    },
    
    LargeImageButton: {
        
        container: {
            padding: Dimens.LargeImageButton.Container.padding,
        },
        containerLargePadding: {
            padding: Dimens.LargeImageButton.Container.largePadding,
        },
        
    },
    
    Checkbox: {
        
        text: {
            marginLeft: Dimens.Checkbox.Text.marginLeft,
            lineHeight: Dimens.Checkbox.Text.lineHeight,
            fontSize: Dimens.Checkbox.Text.fontSize,
        },
        
    },
    
    List: {
        
        itemSeparator: {
            height: 1.2,
            width: '100%',
            backgroundColor: AppColors.mediumWhite,
        },
        
    },
    
    ListItem: {
        
        container: {
            padding: Dimens.ListItem.containerPadding,
            backgroundColor: AppColors.white,
        },
        containerLargePadding: {
            paddingHorizontal: Dimens.ListItem.containerPadding,
            paddingVertical: moderateScale(10.8, AppDimens.SCALE_FACTOR),
            backgroundColor: AppColors.white,
        },
        
    },
    
    ListSectionItem: {
        
        container: {
            alignItems: 'center',
            padding: Dimens.ListItem.containerPadding,
            backgroundColor: AppColors.lightWhite,
        },
        containerLargePaddingTop: {
            alignItems: 'center',
            padding: Dimens.ListItem.containerPadding,
            paddingTop: Dimens.ListSectionItem.largePaddingTop,
            backgroundColor: AppColors.lightWhite,
        },
        
    },

    Dropdown: {
        
        container: {
            backgroundColor: AppColors.lightMediumWhite,
            marginTop: moderateScale(8, AppDimens.SCALE_FACTOR), 
        },
        contentContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
        },
        text: {
            height: moderateScale(36, AppDimens.SCALE_FACTOR),
            padding: 0,
            textAlign: 'center',
            borderWidth: Dimens.Dropdown.textBorderWidth,
            borderColor: AppColors.lightMediumWhite,
            fontSize: Dimens.Dropdown.textFontSize,
            fontWeight: '700',
            color: AppColors.black,
        },
        leftIcon: {
            ...AppStyles.VIEWS.Drawings.triangle,
            marginRight: Dimens.Dropdown.leftIconMarginRight,
            marginTop: Dimens.Dropdown.leftIconMarginTop,
            color: AppColors.black,
        },
        rightIcon: {
            ...AppStyles.VIEWS.Drawings.triangle,
            marginLeft: Dimens.Dropdown.rightIconMarginLeft,
            marginTop: Dimens.Dropdown.rightIconMarginTop,
            color: AppColors.black,
        },
        
    },

    DropdownItem: {
        
        container: {
            padding: Dimens.DropdownItem.containerPadding,
        },
        text: {
            fontSize: Dimens.DropdownItem.textFontSize,
        },
        
    },
    
    Dialog: {
        
        CancelButton: {
        
            container: {
                position: 'absolute',
                top: Dimens.Dialog.Content.Container.padding / 2,
                right: Dimens.Dialog.Content.Container.padding / 2,
                padding: Dimens.Dialog.CancelButton.Container.padding,
                zIndex: 1,
            },
            
        },
        
        Content: {
        
            container: {
                ...WIDGETS_S_DIALOG_S_CONTENT_CONTAINER_O_BASE,
                width: Dimens.Dialog.Content.Container.width,
                height: Dimens.Dialog.Content.Container.height,
                top: Dimens.Dialog.Content.Container.marginTop,
            },
            smallContainer: {
                ...WIDGETS_S_DIALOG_S_CONTENT_CONTAINER_O_BASE,
                width: Dimens.Dialog.Content.SmallContainer.width,
                height: Dimens.Dialog.Content.SmallContainer.height,
                top: Dimens.Dialog.Content.SmallContainer.marginTop,
            },
            tallContainer: {
                ...WIDGETS_S_DIALOG_S_CONTENT_CONTAINER_O_BASE,
                width: Dimens.Dialog.Content.TallContainer.width,
                height: Dimens.Dialog.Content.TallContainer.height,
                top: Dimens.Dialog.Content.TallContainer.marginTop,
            },
            squareContainer: {
                ...WIDGETS_S_DIALOG_S_CONTENT_CONTAINER_O_BASE,
                width: Dimens.Dialog.Content.SquareContainer.width,
                height: Dimens.Dialog.Content.SquareContainer.height * .95,
                top: Dimens.Dialog.Content.SquareContainer.marginTop,
                alignItems: 'center',
                justifyContent: 'center',
            },
            
        },
        
        Image: {
        
            container: {
                width: Dimens.Dialog.Image.Container.widthAndHeight,
                height: Dimens.Dialog.Image.Container.widthAndHeight,
                borderRadius: 8,
            },
            
        },

        RecordStartButton: {
            
            container: {
                width: Dimens.Dialog.RecordStartButton.Container.widthAndHeight,
                height: Dimens.Dialog.RecordStartButton.Container.widthAndHeight,
                padding: Dimens.Button.padding,
                alignItems: 'center',
                justifyContent:'center',
                borderWidth: 1,
                borderRadius: 100,
                borderColor: AppColors.red,
                backgroundColor: AppColors.red,
            },
            text: {
                ...WIDGETS_S_BUTTON_S_TEXT_O_MAIN,
                fontWeight: 'bold',
            },
            
        },

        RecordStopButton: {
            
            container: {
                width: Dimens.Dialog.RecordStartButton.Container.widthAndHeight,
                height: Dimens.Dialog.RecordStartButton.Container.widthAndHeight,
                padding: Dimens.Button.padding,
                alignItems: 'center',
                justifyContent:'center',
                borderWidth: 1,
                borderColor: AppColors.red,
                backgroundColor: AppColors.red,
            },
            text: {
                ...WIDGETS_S_BUTTON_S_TEXT_O_MAIN,
                fontWeight: 'bold',
            },
            
        },
        
    },
    
    ListDialogItem: {
        
        contentContainer: {
            padding: Dimens.ListDialogItem.contentContainerPadding,
        },
        text: {
            marginLeft: Dimens.DropdownItem.textMarginLeft,
            fontSize: Dimens.DropdownItem.textFontSize,
        },
        
    },
    
    Slider: {
        
        container: {
            alignSelf: 'stretch',
            transform: [{ rotate: '180deg' }],
            height: Dimens.Slider.Container.height,
        },
        
    },
    
    Switch: {
        
        contentContainer: {
            flexDirection: 'row',
        },
        parentContainer: {
            flex: 1,
            marginLeft: Dimens.Switch.parentContainerMarginLeft,
            justifyContent: 'center',
        },
        
    },
    
    CircleLoadingBar: {
        
        container: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            padding: Dimens.CircleLoadingBar.Container.padding,
        },
        innerCircle: {
            width: Dimens.CircleLoadingBar.InnerCircle.width,
            height: Dimens.CircleLoadingBar.InnerCircle.height,
        },
        text: {
            marginTop: Dimens.CircleLoadingBar.Text.marginTop,
            fontSize: Dimens.CircleLoadingBar.Text.fontSize,
            fontWeight: 'bold',
        },
        subtitleText: {
            marginTop: Dimens.CircleLoadingBar.Text.marginTop,
            fontSize: Dimens.CircleLoadingBar.SubtitleText.fontSize,
        },
        
    },
    
}
