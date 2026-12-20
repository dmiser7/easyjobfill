/*
* File:
*   string-utils.js
* 
* Description:
*   String utilities
*/

/**
 * Convert camel case to sentence text case.
 * @param {String} word    The camel cased word
 */
export function convertCamelCaseToSentenceTextCase(word) {
    var result = word.replace(/([A-Z])/g, ' $1');
    return result.charAt(0).toUpperCase() + result.slice(1);
};

/**
 * Convert value text to sentence text case (e.g. "entry_level" --> "Entry Level").
 * @param {String} word    The camel cased string
 */
export function convertValueTextToSentenceTextCase(word) {
  var result = word.replace(/_/g, ' ');
  result = result.replace(/\b\w/g, (l) => l.toUpperCase());
  return result;
}

/**
 * Convert a string to camel case.
 * @param {String} string    The string
 */
export function convertStringToCamelCase(string) {
    string = string.replace(/\b\w/g, (l) => l.toUpperCase());
    string = string.replace(/\s/g, '');
    string = string.charAt(0).toLowerCase() + string.substring(1);
    return string;
};

export function formatPhoneNumber(phoneNumberString) {
    var cleaned = ('' + phoneNumberString).replace(/\D/g, '');
    var match = cleaned.match(/^(1|)?(\d{3})(\d{3})(\d{4})$/);
    if (match) {
        var intlCode = match[1] ? '+1 ' : '';
        return [intlCode, '(', match[2], ') ', match[3], '-', match[4]].join('');
    }
    return null;
};

/**
 * Capitalize the first letter of each word.
 * @param {String} string    The string to capitalize the words of
 */
export function capitalizeFirstLetterOfEachWord(string) {
    return string.replace(/\b\w/g, (l) => l.toUpperCase());
};

export function getFirstLetterOfEachWord(string) {
    let matches = string.match(/\b(\w)/g); // e.g. ['t','q','b','f']
    return matches.join('');
};

export default {
    convertCamelCaseToSentenceTextCase,
    convertValueTextToSentenceTextCase,
    formatPhoneNumber,
    getFirstLetterOfEachWord, 
};
