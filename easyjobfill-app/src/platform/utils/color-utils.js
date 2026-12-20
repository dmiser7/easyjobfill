/*
* File:
*   color-utils.js
* 
* Description:
*   Color utilities
*/

/**
* Convert a hexidecimal value to RGB.
* @param {String} hexidecimal The hexidecimal value
* @param {Number} alpha       The alpha value
*/
export function hexToRgb(hexidecimal, alpha = 1) {
    let c;
    if (/^#([A-Fa-f0-9]{3}){1,2}$/.test(hexidecimal)) {
        c = hexidecimal.substring(1).split('');
        if (c.length == 3) {
            c = [c[0], c[0], c[1], c[1], c[2], c[2]];
        }
        c = '0x' + c.join('');
        const r = (c >> 16) & 255;
        const g = (c >> 8) & 255;
        const b = c & 255;
        return {
            r,
            g,
            b,
            rgba: 'rgba(' + [r, g, b].join(',') + ',' + ( alpha / 100 ) + ')',
        };
    }
    throw new Error('hexToRgb: bad hexidecimal');
};

export default {
    hexToRgb, 
}
