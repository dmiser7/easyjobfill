/*
 * File:
 *   string-utils.js
 *
 * Description:
 *   String utilities
 */

/**
 * Convert camel case to sentence text case (e.g. "contractToHire" --> "Contract To Hire").
 * @param {String} string    The camel cased string
 */
export function convertCamelCaseToSentenceTextCase(string) {
  if (string === undefined || string === null || string === '') return '';
  var result = string.replace(/([A-Z])/g, ' $1');
  return result.charAt(0).toUpperCase() + result.slice(1);
}

/**
 * Convert value text to sentence text case (e.g. "entry_level" --> "Entry Level").
 * @param {String} string    The camel cased string
 */
export function convertValueTextToSentenceTextCase(string) {
  if (string === undefined || string === null || string === '') return '';
  var result = string.replace(/_/g, ' ');
  result = result.replace(/\b\w/g, (l) => l.toUpperCase());
  return result;
}

/**
 * Convert a string to camel case (e.g. "Contract To Hire" --> "contractToHire").
 * @param {String} string    The string
 */
export function convertStringToCamelCase(string) {
  if (!string) return '';
  var result = string.replace(/\b\w/g, (l) => l.toUpperCase());
  result = result.replace(/\s/g, '');
  result = result.charAt(0).toLowerCase() + result.substring(1);
  return result;
}

/**
 * Convert upper case value text to camel case (e.g. "CONTRACT_TO_HIRE" --> "contractToHire").
 * @param {String} string    The camel cased string
 */
export function convertUpperCaseValueTextToCamelCase(string) {
  if (!string) return '';
  var result = string.toLowerCase();
  result = result.replace(/_/g, ' ');
  result = result.replace(/\b\w/g, (l) => l.toUpperCase());
  result = result.replace(/\s/g, '');
  result = result.charAt(0).toLowerCase() + result.substring(1);
  return result;
}

/**
 * Convert camel case text to upper case value (e.g. "contractToHire" --> "CONTRACT_TO_HIRE").
 * @param {String} string    The camel cased string
 */
export function convertCamelCaseTextToUpperCaseValue(string) {
  if (!string) return '';
  var result = string.replace(/([A-Z])/g, ' $1');
  result = result.replace(/\s/g, '_');
  result = result.toUpperCase();
  return result;
}

export function formatPhoneNumber(phoneNumberString) {
  var cleaned = ('' + phoneNumberString).replace(/\D/g, '');
  var match = cleaned.match(/^(1|)?(\d{3})(\d{3})(\d{4})$/);
  if (match) {
    var intlCode = match[1] ? '+1 ' : '';
    return [intlCode, '(', match[2], ') ', match[3], '-', match[4]].join('');
  }
  return null;
}

export function formatCurrency(numStr, currency) {
  if (numStr === '' || numStr === undefined || numStr === null) return '';
  if (currency === '' || currency === undefined || currency === null) return '';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    maximumFractionDigits: 0,
  }).format(numStr);
}

/**
 * Capitalize the first letter of each word.
 * @param {String} string    The string to capitalize the words of
 */
export function capitalizeFirstLetterOfEachWord(string) {
  return string.replace(/\b\w/g, (l) => l.toUpperCase());
}

export function getFirstLetterOfEachWord(string) {
  let matches = string.match(/\b(\w)/g); // e.g. ['t','q','b','f']
  return matches.join('');
}

/*
 * Translations
 */
const JOB_WORK_MODELS = Object.freeze({
  inOffice: 'On Site',
  remote: 'Remote',
  hybrid: 'Hybrid',
  onTheRoad: 'On The Road',
});

export function getWorkModel(workModel) {
  return JOB_WORK_MODELS[workModel] ?? workModel;
}

export default {
  convertCamelCaseTextToUpperCaseValue,
  convertCamelCaseToSentenceTextCase,
  convertValueTextToSentenceTextCase,
  formatPhoneNumber,
  getFirstLetterOfEachWord,
  formatCurrency,
  getWorkModel,
};
