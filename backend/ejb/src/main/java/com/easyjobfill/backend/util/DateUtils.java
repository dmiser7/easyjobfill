package com.easyjobfill.backend.util;

import java.text.DateFormat;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.*;

/**
 * Date utilities
 */
public class DateUtils {
    private static final Logger LOGGER = new Logger(DateUtils.class);
    private static final DateFormat ISO8601_DATE_FORMAT;
    private static final DateFormat ISO8601_DATE_FORMAT_NO_MILLISECONDS;
    private static final DateFormat ISO8601_DATE_FORMAT_UTC;
    private static final DateFormat ISO8601_DATE_FORMAT_NO_MILLISECONDS_UTC;
    private static final DateFormat ISO8601_DATE_FORMAT_WITH_TIMEZONE_UTC;
    private static final SimpleDateFormat MONTH_DAY_HOUR_MINUTE_DATE_FORMAT = new SimpleDateFormat("MM/dd h:mma", Locale.US); // "05/20 3:40pm"
    private static final SimpleDateFormat HOUR_MINUTE_DATE_FORMAT = new SimpleDateFormat("h:mma", Locale.US);
    private static final SimpleDateFormat MONTH_NAME_FORMAT = new SimpleDateFormat("MMMM", Locale.US);
    private static final SimpleDateFormat MONTH_DAY_FORMAT = new SimpleDateFormat("MMMM", Locale.US);
    public enum DateEntity {
        YEAR, MONTH, DAY_OF_MONTH, HOUR, MINUTE, SECOND, MILLISECOND
    }
    private static final List<String> ISO_8601_STRING_LIST = Arrays.asList(
            "yyyy-MM-dd'T'HH:mm:ss'Z'",
            "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'",
            "yyyy-MM-dd'T'HH:mm:ssZ",
            "yyyy-MM-dd'T'HH:mm:ss.SSSZ",
            "yyyy-MM-dd'T'HH:mm:ssXXX",
            "yyyy-MM-dd'T'HH:mm:ss.SSSXXX",
            "yyyy-MM-dd HH:mm:ss",
            "yyyy-MM-dd HH:mm:ss.SSS",
            "yyyy-MM-dd HH:mm:ss Z",
            "yyyy-MM-dd HH:mm:ss.SSS Z",
            "yyyy-MM-dd HH:mm:ss XXX",
            "yyyy-MM-dd HH:mm:ss.SSS XXX");
    public static final TimeZone UTC_TIME_ZONE;
    public static final Calendar UTC_CALENDAR;

    private static final String[] DAYS_OF_MONTH = { "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th", "13th", "14th", "15th", "16th", "17th", "18th", "19th", "20th", "21st", "22nd", "23rd", "24th", "25th", "26th", "27th", "28th", "29th", "30th", "31st" };

    static {
        UTC_TIME_ZONE = TimeZone.getTimeZone("UTC");
        ISO8601_DATE_FORMAT = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US);
        ISO8601_DATE_FORMAT_NO_MILLISECONDS = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss'Z'", Locale.US);
        ISO8601_DATE_FORMAT_UTC = (DateFormat) ISO8601_DATE_FORMAT.clone();
        ISO8601_DATE_FORMAT_UTC.setTimeZone(UTC_TIME_ZONE);
        ISO8601_DATE_FORMAT_NO_MILLISECONDS_UTC = (DateFormat) ISO8601_DATE_FORMAT_NO_MILLISECONDS.clone();
        ISO8601_DATE_FORMAT_NO_MILLISECONDS_UTC.setTimeZone(UTC_TIME_ZONE);
        ISO8601_DATE_FORMAT_WITH_TIMEZONE_UTC = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSSXXX", Locale.US);
        ISO8601_DATE_FORMAT_WITH_TIMEZONE_UTC.setTimeZone(UTC_TIME_ZONE);

        UTC_CALENDAR = Calendar.getInstance();
        UTC_CALENDAR.setTimeZone(UTC_TIME_ZONE);
    }

    /**
     * Convert date to ISO-8601 format (yyyy-MM-dd'T'HH:mm:ss.SSS'Z') using UTC time by default.
     * See {@link #toIso8601(Date, boolean)}.
     * @param date Date to format
     * @return Date formatted in ISO-8601.
     */
    public static String toIso8601(Date date) {
        return toIso8601(date, true);
    }

    /**
     * Convert date to ISO-8601 format (yyyy-MM-dd'T'HH:mm:ss.SSS'Z').
     * @param date Date to format
     * @param formatToUtcTimeZone Whether or not to format to UTC time
     * @return Date formatted in ISO-8601.
     */
    public static String toIso8601(Date date, boolean formatToUtcTimeZone) {
        if (formatToUtcTimeZone) {
            return ISO8601_DATE_FORMAT_UTC.format(date);
        } else {
            return ISO8601_DATE_FORMAT.format(date);
        }
    }

    /**
     * Convert date to ISO-8601 format discluding milliseconds (yyyy-MM-dd'T'HH:mm:ss) using UTC time by default.
     * See {@link #toIso8601NoMillis(Date, boolean)}.
     * @param date Date to format
     * @return Date formatted in ISO-8601 discluding milliseconds
     */
    public static String toIso8601NoMillis(Date date) {
        return toIso8601NoMillis(date, true);
    }

    /**
     * Convert date to ISO-8601 format discluding milliseconds (yyyy-MM-dd'T'HH:mm:ss).
     * @param date Date to format
     * @param formatToUtcTimeZone Whether or not to format to UTC time
     * @return Date formatted in ISO-8601 discluding milliseconds
     */
    public static String toIso8601NoMillis(Date date, boolean formatToUtcTimeZone) {
        if (formatToUtcTimeZone) {
            return ISO8601_DATE_FORMAT_NO_MILLISECONDS_UTC.format(date);
        } else {
            return ISO8601_DATE_FORMAT_NO_MILLISECONDS.format(date);
        }
    }

    /**
     * Parse a ISO-8601 formatted date string to a Date object with no time offset and using UTC time by default.
     * See {@link #fromIso8601(String, boolean)}.
     */
    public static Date fromIso8601(String iso8601Date) {
        return fromIso8601(iso8601Date, true);
    }

    /**
     * Parse a ISO-8601 formatted date string to a Date object.
     * @param iso8601Date ISO-8601 formatted date string
     * @param formatFromUtcTimeZone Whether or not to format from UTC time
     * @return Date object of ISO-8601 date.
     */
    public static Date fromIso8601(String iso8601Date, boolean formatFromUtcTimeZone) {
        Date date = null;
        for (String is08601Strn : ISO_8601_STRING_LIST) {
            try {
                DateFormat dateForm = new SimpleDateFormat(is08601Strn, Locale.US);
                if (formatFromUtcTimeZone) {
                    dateForm.setTimeZone(UTC_TIME_ZONE);
                }
                date = dateForm.parse(iso8601Date);
                break;
            } catch (ParseException ignored) { }
        }

        if (date == null) {
            LOGGER.error("Failed to parse ISO-8601 string \"{}\" to Date", iso8601Date);
        }
        return date;
    }

    /**
     * Check if a date string is in a valid format.
     * @param format The date format to check against
     * @param date The date string to check
     * @param locale The locale to use
     * @return True if the date string is valid and false if not
     */
    public static boolean isDateStringInValidFormat(String format, String date, Locale locale) {
        DateTimeFormatter dateFormr = DateTimeFormatter.ofPattern(format, locale);
        try {
            ZonedDateTime zonedDateTime = ZonedDateTime.parse(date, dateFormr);
            return zonedDateTime.format(dateFormr).equals(date);
        } catch (DateTimeParseException e) {
            try {
                LocalDateTime localDate = LocalDateTime.parse(date, dateFormr);
                return localDate.format(dateFormr).equals(date);
            } catch (DateTimeParseException e2) {
                try {
                    LocalDate localDate = LocalDate.parse(date, dateFormr);
                    return localDate.format(dateFormr).equals(date);
                } catch (DateTimeParseException e3) {
                    try {
                        LocalTime localTime = LocalTime.parse(date, dateFormr);
                        return localTime.format(dateFormr).equals(date);
                    } catch (DateTimeParseException ignored) { }
                }
            }
        }
        return false;
    }

    /**
     * Check if a date string is in a valid ISO-8601 format.
     * @param date The date string to check
     * @return True if the date string is valid and false if not
     */
    public static boolean isDateStringInValidIso8601Format(String date) {
        for (String iso8601 : ISO_8601_STRING_LIST) {
            if (isDateStringInValidFormat(iso8601, date, Locale.ENGLISH)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Date conversion utilities
     */
    public static final class ConversionUtils {

        /**
         * Convert milliseconds to seconds.
         */
        public static double millisecondsToSeconds(long milliseconds) {
            return milliseconds / 1000.0;
        }

        /**
         * Convert milliseconds to days.
         */
        public static double millisecondsToDays(long milliseconds) {
            return (double) milliseconds / ( 1000 * 60 * 60 * 24 );
        }

        /**
         * Convert seconds to minutes.
         */
        public static double secondsToMinutes(int seconds) {
            return seconds / 60.0;
        }

        /**
         * Convert minutes to hours.
         */
        public static double minutesToHours(int minutes) {
            return minutes / 60.0;
        }

    }

    /**
     * Same as formatMillisecondsToSeconds(long, int) using no decimal places by default.
     */
    public static String formatMillisecondsToSeconds(long milliseconds) {
        return NumberUtils.formatDecimal((double) milliseconds / 1000, 0);
    }

    /**
     * Same as formatMillisecondsToMinutes(long, int) using no decimal places by default.
     */
    public static String formatMillisecondsToMinutes(long milliseconds) {
        return NumberUtils.formatDecimal((double) milliseconds / (1000 * 60), 0);
    }

    /**
     * Same as formatMillisecondsToHours(long, int) using no decimal places by default.
     */
    public static String formatMillisecondsToHours(long milliseconds) {
        return NumberUtils.formatDecimal((double) milliseconds / (1000 * 60 * 60), 0);
    }

    /**
     * Same as formatMillisecondsToDays(long, int) using no decimal places by default.
     */
    public static String formatMillisecondsToDays(long milliseconds) {
        return NumberUtils.formatDecimal((double) milliseconds / (1000 * 60 * 60 * 24), 0);
    }

    /**
     * Format milliseconds to a time measured with the correct unit.
     * @return A time with its unit of measurement (e.g. "42 minutes")
     */
    public static String formatMillisecondsToTimeWithUnit(long milliseconds) {
        String unit, remTimeStr;
        if (milliseconds < 1000 * 60) {
            remTimeStr = (milliseconds >= 500) ? DateUtils.formatMillisecondsToSeconds(milliseconds) : "1";
            unit = (milliseconds >= 1000 * 1.5) ? " seconds" : " second";
        } else if (milliseconds < ( 1000 * 60 ) * 59) { // 1000 * 60 = 1 minute
            remTimeStr = DateUtils.formatMillisecondsToMinutes(milliseconds);
            unit = (milliseconds >= 1000 * 60 * 1.5) ? " minutes" : " minute";
        } else if (milliseconds <= ( 1000 * 60 * 60 ) * 23) { // 1000 * 60 * 60 = 1 hour
            remTimeStr = DateUtils.formatMillisecondsToHours(milliseconds);
            unit = (milliseconds >= 1000 * 60 * 60 * 1.5) ? " hours" : " hour";
        } else {
            remTimeStr = DateUtils.formatMillisecondsToDays(milliseconds);
            unit = (milliseconds >= 1000 * 60 * 60 * 24 * 1.5) ? " days" : " day";
        }
        return remTimeStr + unit;
    }

    /**
     * Get a new {@link Calendar} instance using the UTC time zone.
     */
    public static Calendar getUTCCalendar() {
        return UTC_CALENDAR;
    }

    /**
     * Date round utilities
     */
    public static final class RoundUtils {

        /**
         * Floor round a date to a time unit.
         */
        public static Date floorRoundDateToTimeUnit(Date date, int calendarUnit) {
            return floorRoundDateToTimeUnit(date, calendarUnit, false);
        }

        /**
         * Floor round a date to a time unit.
         * @param roundUtcTime Round the UTC time of the date
         * @return Rounded date of the current time zone or UTC time
         */
        public static Date floorRoundDateToTimeUnit(Date date, int calendarUnit, boolean roundUtcTime) {
            Calendar caln;
            if (roundUtcTime) {
                caln = DateUtils.getUTCCalendar();
            } else {
                caln = Calendar.getInstance();
            }
            caln.setTime(date);
            switch (calendarUnit) {
                case Calendar.SECOND:
                    caln.set(Calendar.MILLISECOND, 0);
                    break;
                case Calendar.MINUTE:
                    caln.set(Calendar.MILLISECOND, 0);
                    caln.set(Calendar.SECOND, 0);
                    break;
                case Calendar.HOUR:
                    caln.set(Calendar.MILLISECOND, 0);
                    caln.set(Calendar.SECOND, 0);
                    caln.set(Calendar.MINUTE, 0);
                    break;
                case Calendar.DAY_OF_MONTH:
                    caln.set(Calendar.MILLISECOND, 0);
                    caln.set(Calendar.SECOND, 0);
                    caln.set(Calendar.MINUTE, 0);
                    // Note that even though Calendar uses time zone UTC by default, #set() runs on the current time
                    // zone for time unit hour. Also note that time unit HOUR uses hours 0 - 11 and HOUR_OF_DAY uses
                    // hours 0 - 23.
                    caln.set(Calendar.HOUR_OF_DAY, 0);
                    break;
                case Calendar.MONTH:
                    caln.setTime(floorRoundDateToTimeUnit(caln.getTime(), Calendar.DAY_OF_MONTH, roundUtcTime));
                    caln.set(Calendar.DAY_OF_MONTH, 0);
                    // Note that setting the day of month to 0 sets it to the last day of the previous month so one day has
                    // to be added.
                    caln.add(Calendar.DAY_OF_MONTH, 1);
                    break;
                case Calendar.YEAR:
                    caln.setTime(floorRoundDateToTimeUnit(caln.getTime(), Calendar.MONDAY, roundUtcTime));
                    caln.set(Calendar.MONTH, 0);
                    break;
                default:
                    throw new IllegalArgumentException("Invalid calendar unit");
            }
            return caln.getTime();
        }

    }

    /**
     * Date format utilities
     */
    public static final class FormatUtils {

        /**
         * Convert a time offset in seconds to a time offset string in the format [+-][0-9]{4}.
         */
        public static String convertTimeOffsetSecondsToTimeOffsetString(int timeOffsetSeconds) {
            int timeOffsMints = (int) ConversionUtils.secondsToMinutes(timeOffsetSeconds);
            if (timeOffsetSeconds == 0) {
                return "Z";
            } else {
                double hours = ConversionUtils.minutesToHours(timeOffsMints);
                int remnMints = timeOffsMints - ((int) hours * 60);
                String hoursPadd = NumberUtils.padNumber((int) hours, 2);
                String remnMintsPadd = NumberUtils.padNumber(Math.abs(remnMints), 2);
                hoursPadd = (hoursPadd.charAt(0) != '-') ? "+" + hoursPadd : hoursPadd;
                return hoursPadd + remnMintsPadd;
            }
        }

    }

    /**
     * Date parse utilities
     */
    public static final class ParseUtils {

        /**
         * Parse a time offset string in the format [+-][0-9]{4} to hours and minutes.
         * @return An int array where the first element is hours and the second is minutes
         */
        public static int[] parseTimeOffsetToHoursAndMinutes(String timeOffset) {
            boolean doesTimsStrnContNegtTimeOffs = timeOffset.contains("-");
            int timeOffsHours = Integer.parseInt(timeOffset.substring(1, 3));
            int timeOffsMints = Integer.parseInt(timeOffset.substring(3));
            timeOffsHours = (doesTimsStrnContNegtTimeOffs) ? -1 * timeOffsHours : timeOffsHours;
            timeOffsMints = (doesTimsStrnContNegtTimeOffs) ? -1 * timeOffsMints : timeOffsMints;
            return new int[] { timeOffsHours, timeOffsMints };
        }

        /**
         * Parse a time offset string in the format [+-][0-9]{4} to seconds.
         * @return The time offset in seconds
         */
        public static int parseTimeOffsetToSeconds(String timeOffset) {
            int[] timeOffsHoursMints = parseTimeOffsetToHoursAndMinutes(timeOffset);
            return (( timeOffsHoursMints[0] * 3600 ) + ( timeOffsHoursMints[1] * 60 ));
        }

        /**
         * Extract the time offset from an ISO-8601 string.
         */
        public static String extractIso8601TimeOffsetString(String iso8601) {
            String timeOffsStrn = null;
            boolean doesTimsStrnContNegtTimeOffs = iso8601.substring(10).contains("-");
            if (doesTimsStrnContNegtTimeOffs) {
                timeOffsStrn = iso8601.substring(iso8601.lastIndexOf("-"));
            } else if (iso8601.contains("+")) {
                timeOffsStrn = iso8601.substring(iso8601.lastIndexOf("+"));
            }
            return timeOffsStrn;
        }

        /**
         * Extract the time offset from an ISO-8601 string with a time offset in the format [+-][0-9]{4}.
         * @return The time offset in seconds or 0 if no time offset was found in the date string
         */
        public static int extractIso8601TimeOffsetSeconds(String iso8601) {
            String timeOffsStrn = ParseUtils.extractIso8601TimeOffsetString(iso8601);
            if (timeOffsStrn == null) {
                return 0;
            } else {
                return ParseUtils.parseTimeOffsetToSeconds(timeOffsStrn);
            }
        }

    }

}
