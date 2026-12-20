/*
* File:
*   dimens.js
* 
* Description:
*   Dimension constants for the widgets
*/

import {AppDimens} from '../constants';
import {moderateScale} from 'react-native-size-matters';

const SCALE_FACTOR = AppDimens.SCALE_FACTOR;

const WIDGET_TEXT_MAIN_FONT_SIZE = moderateScale(14, SCALE_FACTOR);
const CONTENT_TEXT_MAIN_FONT_SIZE = moderateScale(17, SCALE_FACTOR);

const DIALOG_S_CONTENT_CONTAINER_O_WIDTH = moderateScale(320, SCALE_FACTOR);
const DIALOG_S_CONTENT_SMALL_CONTAINER_O_WIDTH = DIALOG_S_CONTENT_CONTAINER_O_WIDTH * .75;
const DIALOG_S_CONTENT_TALL_CONTAINER_O_WIDTH = DIALOG_S_CONTENT_CONTAINER_O_WIDTH;
const DIALOG_S_CONTENT_SQUARE_CONTAINER_O_WIDTH_AND_HEIGHT = moderateScale(290, SCALE_FACTOR);
const DIALOG_S_CONTENT_CONTAINER_O_MARGIN_TOP = moderateScale(240, SCALE_FACTOR);
const DIALOG_S_CONTENT_TALL_CONTAINER_O_MARGIN_TOP = moderateScale(126, SCALE_FACTOR);

export default {
            
    General: {
    
        separationMargin: moderateScale(21, SCALE_FACTOR),
        smallSeparationMargin: moderateScale(4, SCALE_FACTOR),
        mediumSeparationMargin: moderateScale(10, SCALE_FACTOR),
        largeSeparationMargin: moderateScale(14, SCALE_FACTOR),
        large2SeparationMargin: moderateScale(18, SCALE_FACTOR),
        large3SeparationMargin: moderateScale(22, SCALE_FACTOR),
        large4SeparationMargin: moderateScale(26, SCALE_FACTOR),
        
    },
    
    InputField: {
        
        Parent: {
        
            Container: {
                
                height: moderateScale(34, SCALE_FACTOR),
                marginTop: moderateScale(8, SCALE_FACTOR),
                firstWidgetMarginTop: moderateScale(5, SCALE_FACTOR),
                
            },
            
            MultilineContainer: {
                
                height: moderateScale(80, SCALE_FACTOR),
                
            },
                
        },
        
        Text: {
        
            Main: {
        
                top: moderateScale(1, SCALE_FACTOR),
                bottom: moderateScale(0, SCALE_FACTOR),
                fontSize: WIDGET_TEXT_MAIN_FONT_SIZE,
                
            },
        
            Header: {
        
                fontSize: WIDGET_TEXT_MAIN_FONT_SIZE,
                
            },
            
        },
        
        Button: {
        
            Container: {
            
                padding: moderateScale(12, SCALE_FACTOR),
                
            },
        
            Image: {
            
                widthAndHeight: moderateScale(28, SCALE_FACTOR),
                                
            },
            
        },
        
    },
    
    Text: {
        
        labelFontSize: WIDGET_TEXT_MAIN_FONT_SIZE,
        linkFontSize: WIDGET_TEXT_MAIN_FONT_SIZE * .92,
        linkContainerPaddingHorizontal: moderateScale(14, SCALE_FACTOR),
        linkContainerPaddingVertical: moderateScale(8, SCALE_FACTOR),
        centerScreenMessageFontSize: CONTENT_TEXT_MAIN_FONT_SIZE,
        firstTextMarginTop: moderateScale(3, SCALE_FACTOR),
        
    },
    
    Button: {
        
        width: moderateScale(140, SCALE_FACTOR),
        height: moderateScale(35, SCALE_FACTOR),
        padding: 0,
        borderRadius: 0,
        textFontSize: WIDGET_TEXT_MAIN_FONT_SIZE,
        inputFieldMarginTop: moderateScale(42, SCALE_FACTOR),
        
    },
    
    ButtonTransparent: {
        
        borderWidth: 2,
        
    },
    
    CircleFloatingButton: {
    
        Container: {
        
            widthAndHeight: moderateScale(58, SCALE_FACTOR),
            screenSeparationMargin: moderateScale(35, SCALE_FACTOR),
            padding: 0,
            borderRadius: 0,
            textFontSize: WIDGET_TEXT_MAIN_FONT_SIZE + 2,
            
        },
        
        Icon: {
            
            widthAndHeight: moderateScale(28, SCALE_FACTOR),
            
        },
        
    },
    
    SmallImageButton: {
        
        Container: {
        
            widthAndHeight: moderateScale(20, SCALE_FACTOR),
            padding: moderateScale(16, SCALE_FACTOR),
                        
        },
        
    },
    
    MediumImageButton: {
        
        Container: {
        
            widthAndHeight: moderateScale(22, SCALE_FACTOR),
            padding: moderateScale(10, SCALE_FACTOR),
            smallPadding: moderateScale(4, SCALE_FACTOR),
                        
        },
        
    },
    
    LargeImageButton: {
        
        Container: {
        
            widthAndHeight: moderateScale(25, SCALE_FACTOR),
            padding: moderateScale(12, SCALE_FACTOR),
            largePadding: moderateScale(14, SCALE_FACTOR),
                        
        },
        
    },
    
    Checkbox: {
        
        Container: {
            
            widthAndHeight: moderateScale(17, SCALE_FACTOR),
                    
        },
        
        Text: {
            
            marginLeft: moderateScale(8, SCALE_FACTOR),
            lineHeight: moderateScale(18, SCALE_FACTOR),
            fontSize: WIDGET_TEXT_MAIN_FONT_SIZE,
                    
        },
            
    },
    
    ListItem: {
        
        containerPadding: moderateScale(9, SCALE_FACTOR),
        
    },
    
    ListSectionItem: {
        
        largePaddingTop: moderateScale(36, SCALE_FACTOR),
        
    },
    
    Dropdown: {
        
        containerHeight: moderateScale(27, SCALE_FACTOR),
        textBorderWidth: 1,
        textFontSize: moderateScale(15, SCALE_FACTOR),
        leftIconMarginRight: moderateScale(7, SCALE_FACTOR),
        rightIconMarginLeft: moderateScale(7, SCALE_FACTOR),
        rightIconMarginTop: moderateScale(2, SCALE_FACTOR),
        
    },
    
    DropdownItem: {
        
        containerPadding: moderateScale(10, SCALE_FACTOR),
        textMarginLeft: moderateScale(10, SCALE_FACTOR),
        textFontSize: moderateScale(13, SCALE_FACTOR),
    
    },
    
    Dialog: {
        
        CancelButton: {
        
            Container: {
            
                widthAndHeight: moderateScale(19, SCALE_FACTOR),
                padding: moderateScale(11, SCALE_FACTOR),
                                
            },
                            
        },
        
        Content: {
        
            Container: {
            
                width: DIALOG_S_CONTENT_CONTAINER_O_WIDTH,
                height: DIALOG_S_CONTENT_CONTAINER_O_WIDTH * .5,
                marginTop: DIALOG_S_CONTENT_CONTAINER_O_MARGIN_TOP,
                padding: moderateScale(22, SCALE_FACTOR),
                                
            },
        
            SmallContainer: {
            
                width: DIALOG_S_CONTENT_SMALL_CONTAINER_O_WIDTH,
                height: DIALOG_S_CONTENT_SMALL_CONTAINER_O_WIDTH * .5,
                marginTop: DIALOG_S_CONTENT_CONTAINER_O_MARGIN_TOP,
                                
            },
            
            TallContainer: {
            
                width: DIALOG_S_CONTENT_TALL_CONTAINER_O_WIDTH,
                height: DIALOG_S_CONTENT_TALL_CONTAINER_O_WIDTH * .68,
                marginTop: DIALOG_S_CONTENT_TALL_CONTAINER_O_MARGIN_TOP,
                                
            },
            
            SquareContainer: {
            
                width: DIALOG_S_CONTENT_SQUARE_CONTAINER_O_WIDTH_AND_HEIGHT,
                height: DIALOG_S_CONTENT_SQUARE_CONTAINER_O_WIDTH_AND_HEIGHT,
                marginTop: DIALOG_S_CONTENT_CONTAINER_O_MARGIN_TOP,
                                
            },
                            
        },
        
        Image: {
        
            Container: {
            
                widthAndHeight: DIALOG_S_CONTENT_SQUARE_CONTAINER_O_WIDTH_AND_HEIGHT * .38,
                                
            },
                            
        },
        
        General: {
            
            itemsSeparationMargin: moderateScale(24, SCALE_FACTOR),
                            
        },
        
        RecordStartButton: {
        
            Container: {
            
                widthAndHeight: moderateScale(65, SCALE_FACTOR),
                                
            },
                            
        },
        
    },
    
    ListDialogItem: {
        
        contentContainerPadding: moderateScale(10, SCALE_FACTOR),
        iconWidthAndHeight: moderateScale(16, SCALE_FACTOR),
        textFontSize: moderateScale(14, SCALE_FACTOR),
        
    },
    
    Slider: {
        
        Container: {
        
            height: moderateScale(40, SCALE_FACTOR),

        }
        
    },
    
    Switch: {
        
        parentContainerMarginLeft: moderateScale(24, SCALE_FACTOR),
        
    },
    
    CircleLoadingBar: {
        
        Container: {
            
            padding: moderateScale(24, SCALE_FACTOR),
            
        },
        
        InnerCircle: {
        
            width: moderateScale(40, AppDimens.SCALE_FACTOR),
            height: moderateScale(24, AppDimens.SCALE_FACTOR),
                            
        },
        
        Text: {
            
            marginTop: moderateScale(18, SCALE_FACTOR),
            fontSize: CONTENT_TEXT_MAIN_FONT_SIZE,
                        
        },
        
        SubtitleText: {
            
            fontSize: moderateScale(24, SCALE_FACTOR),
                        
        }
        
    },
    
    ProgressBar: {
        
        animationDurationMs: 300,
        
    },
    
}
