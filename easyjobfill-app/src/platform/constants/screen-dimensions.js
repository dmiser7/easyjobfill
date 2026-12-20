/*
* File:
*   screen-dimensions.js
* 
* Description:
*   Screen dimension constants
*/

import { Dimensions } from 'react-native';

const width = Dimensions.get('window').width;
const height = Dimensions.get('window').height;

export default {
    window: {
        width,
        height,
    },
    isSmallDevice: width < 300,
};

// Android emulator dpi Dimensions widths and heights:
//   640dpi: width: 270; height: 480
//   360dpi: width: 480; height: 853.333
//   160dpi: width: 1080; height: 1920
