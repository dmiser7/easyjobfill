/*
* File:
*   date-utils.js
* 
* Description:
*   Date utilities
*/

const MONTHS = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
];

const MONTHS_ABBREVIATED = [
    'Jan.',
    'Feb.',
    'Mar.',
    'Apr.',
    'May',
    'June',
    'July',
    'Aug.',
    'Sept.',
    'Oct.',
    'Nov.',
    'Dec.',
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const UTC_FORMAT_REGEX = new RegExp(
        '([0-9]{4}-[0-9]{2}-[0-9]{2})T([0-9]{2}:[0-9]{2}:[0-9]{2})\\+0000?', 'gi');

/**
* Format an ISO-8601 string to include ISO-8601 literals.
* (e.g. "2020-10-19 18:31:33" -> "2020-10-19T18:31:33Z").
* @param {String} iso8601String  The ISO-8601 string
*/
export const formatIso8601DateStringToIncludeLiterals = (iso8601String) => {
    return iso8601String.replace(UTC_FORMAT_REGEX, '$1T$2Z');
};

/**
* Format an ISO-8601 string to include the time offset.
* (e.g. "2020-10-19 18:31:33" -> "2020-10-19T18:31:33+00:00").
* @param {String} iso8601String  The ISO-8601 string
*/
export const formatIso8601DateStringToIncludeTimeZoneOffset = (iso8601String, useColonFormat, removeMilliseconds) => {
    let iso8601StrnFrmtd = iso8601String.replace('Z', '');
    if (removeMilliseconds) {
        iso8601StrnFrmtd = iso8601StrnFrmtd.split('.')[0];
    }
    return iso8601StrnFrmtd + '+00' + (useColonFormat ? ':' : '') + '00';
};

/**
* Format a date to the month day year format (e.g. "03/12/2020").
* @param {Date|Number} date        The date to format (Date object or epoch)
* @param {Boolean} useUtcTimezone  Whether or not to use UTC timezone
*/
export const formatDateToMonthDayYear = (date, discludeYear = false, useUtcTimezone = false) => {
    let finlDate;
    const argType = {}.toString.call(date).match(/\s(\w+)/)[1];
    switch (argType) {
        case 'Date':
            finlDate = date;
            break;
        case 'Number':
            finlDate = new Date(date);
            break;
        case 'String':
            finlDate = new Date(formatIso8601DateStringToIncludeLiterals(date));
            break;
        default:
            throw 'DateUtls#formatDateToMonthDayYear: Parameter is not of type Date or Number.';
    }
    
    let month;
    let day;
    if (useUtcTimezone) {
        month = date.getUTCMonth();
        day = date.getUTCDate();
    } else {
        month = date.getMonth();
        day = date.getDate();
    }
    return (
        parseInt(month + 1).toString().padStart(2, '0') +
        '/' +
        day.toString().padStart(2, '0') +
        (discludeYear ? '' : (
                '/' +
                finlDate.getFullYear())
        )
    );
};

/**
* Format a date to hours and minutes format (e.g. "8:23am").
* @param {Date|Number} date        The date to format (Date object or epoch)
* @param {Boolean} useUtcTimezone  Whether or not to use UTC timezone
*/
export const formatDateToHourMinutes = (date, useUtcTimezone = false) => {
    let finlDate;
    const argType = {}.toString.call(date).match(/\s(\w+)/)[1];
    switch (argType) {
        case 'Date':
            finlDate = date;
            break;
        case 'Number':
            finlDate = new Date(date);
            break;
        case 'String':
            finlDate = new Date(formatIso8601DateStringToIncludeLiterals(date));
            break;
        default:
            throw 'DateUtls#formatDateToHourMinutes: Parameter is not of type Date or Number.';
    }
    let hour;
    if (useUtcTimezone) {
        hour = finlDate.getUTCHours();
    } else {
        hour = finlDate.getHours();
    }
    let mints = finlDate.getMinutes();
    let ampm = hour >= 12 ? 'pm' : 'am';
    hour = hour % 12;
    hour = hour ? hour : 12; // the hour '0' should be '12'
    mints = mints < 10 ? '0' + mints : mints;
    return hour + ':' + mints + ampm;
};

/**
* Format an ISO-8601 string to date and time format
* (e.g. "11/13/2020 - 8:23am").
* @param {String} iso8601String The ISO-8601 string
*/
export const formatIso8601StringToDateAndTime = (iso8601String) => {
    let date = new Date(formatIso8601DateStringToIncludeLiterals(iso8601String));
    let dateFrmtd = formatDateToMonthDayYear(date) + ' - ';
    dateFrmtd += formatDateToHourMinutes(date);
    return dateFrmtd;
};

export default {
    formatIso8601DateStringToIncludeLiterals,
    formatIso8601DateStringToIncludeTimeZoneOffset,
    formatDateToMonthDayYear,
    formatDateToHourMinutes, 
    formatIso8601StringToDateAndTime, 
}
