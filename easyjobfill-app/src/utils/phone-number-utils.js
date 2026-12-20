/*
* File:
*     phone-number-utils.js
* 
* Description:
*     Phone number utilities
*/

/**
* Format a phone number to a pretty string.
* (e.g. "6210538118" -> "(621) 053-8118").
* @param {String} phoneNumber  The phone number to format
*/
export function formatPhoneNumberToPrettyString(phoneNumber) {
    let first3Nums = phoneNumber.substring(0, 3);
    let midl3Nums = phoneNumber.substring(3, 6);
    let last4Nums = phoneNumber.substring(6, 10);
    return '(' + first3Nums + ') ' + midl3Nums + '-' + last4Nums;
};

export default {
    formatPhoneNumberToPrettyString, 
}
