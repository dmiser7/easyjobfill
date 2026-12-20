package com.easyjobfill.backend.util;

import java.util.regex.Matcher;

/**
 * String utilities
 */
public class StringUtils {

    /**
     * String format utilities
     */
    public static final class FormatUtils {

        /**
         * Format a string of words delimited by a space or underscore to camel case (e.g. "an_example_string" to
         * "anExampleString").
         * @param string The string to format
         */
        public static String formatStringToCamelCase(String string) {
            String newStrn = string.replaceAll("[-_]", " ");
            newStrn = capitalizeWords(newStrn, true);
            newStrn = newStrn.replaceAll(" ", "");
            return Character.toLowerCase(newStrn.charAt(0)) + newStrn.substring(1);
        }

        /**
         * Format a string of words in the camel case format to underscore format
         * (e.g. "anExampleString" to "an_example_string").
         * @param camelCaseString The camel case string to format
         */
        public static String formatCamelCaseStringToUnderscoreString(String camelCaseString) {
            // This regex replaces every capital letter with an underscore and the letter itself (following the underscore).
            return camelCaseString.replaceAll("([A-Z])", "_$1");
        }

        /**
         * See {@link #capitalizeWords(String, boolean, String[], boolean)}.
         * @param lowercaseLetters Set all non-first letters of each word to lowercase
         */
        public static String capitalizeWords(String string, boolean lowercaseLetters) {
            return capitalizeWords(string, lowercaseLetters, null, false);
        }

        /**
         * Capitalize all the words of a String.
         * @param lowercaseLetters Set all non-first letters of each word to lowercase
         * @param discludedWords Words to disclude
         * @param forceLowercaseDiscludedWords Force lowercase the letters of all discluded words in the string
         */
        public static String capitalizeWords(String string, boolean lowercaseLetters, String[] discludedWords,
                                             boolean forceLowercaseDiscludedWords) {
            String words[] = string.split("\\s");
            StringBuilder captdWords = new StringBuilder(string.length());
            for (String word : words) {
                // The word will be empty for each extra space that exists (except at the end) and also if the text is
                // empty itself.
                if (word.equals("")) {
                    captdWords.append(" ");
                    continue;
                }
                boolean isWordDiscd = false;
                if (discludedWords != null) {
                    for (String discWord : discludedWords) {
                        if (discWord.toLowerCase().equals(word.toLowerCase())) {
                            isWordDiscd = true;
                        }
                    }
                }
                if (isWordDiscd) {
                    if (forceLowercaseDiscludedWords) {
                        captdWords.append(word.toLowerCase());
                    } else {
                        captdWords.append(word);
                    }
                } else {
                    String remnLetts = (lowercaseLetters) ? word.substring(1).toLowerCase() : word.substring(1);
                    captdWords.append(Character.toUpperCase(word.charAt(0))).append(remnLetts);
                }
                captdWords.append(" ");
            }
            if (captdWords.length() > 0) {
                captdWords.deleteCharAt(captdWords.length() - 1);
            }
            if (string.length() > 0) {
                if (string.charAt(string.length() - 1) == ' ') {
                    captdWords.append(" ");
                    for (int i = string.length() - 2; i >= 0; i--) {
                        if (string.charAt(i) != ' ') {
                            break;
                        } else {
                            captdWords.append(" ");
                        }
                    }
                }
            }
            return captdWords.toString();
        }

        /**
         * Format a parameter string by replacing each occurrence of "{}" with its corresponding argument.
         * @param s The base string
         * @param objects The string arguments
         * @return The formatted string
         */
        public static String formatParameterString(String s, Object... objects) {
            for (Object object : objects) {
                // Note: Character "$" is the regex group reference character and must be escaped in the object string to
                // prevent #replaceFirst from throwing error "java.lang.IllegalArgumentException: Illegal group reference".
                String objcStrn = object.toString();
                objcStrn = objcStrn.replaceAll("\\$", Matcher.quoteReplacement("\\$"));
                s = s.replaceFirst("\\{\\}", objcStrn);
            }
            return s;
        }

    }

    /**
     * String count utilities
     */
    public static final class CountUtils {

        /**
         * Count the number of occurrences of a String in another String.
         */
        public static int countOccurrences(String string, String targetString) {
            return (string.length() - string.replace(targetString, "").length()) / targetString.length();
        }

        /**
         * This is like {@link #countOccurrences(String, String)} except it only counts chars.
         * Note: There is no performance increase for this method compared to {@link #countOccurrences(String, String)}.
         */
        public static int countCharOccurrences(String string, char targetChar) {
            return (int) string.chars().filter(ch -> ch == targetChar).count();
        }

    }

    /**
     * String pattern utilities
     */
    public static final class PatternUtils {

        /**
         * Repeat a string N number of times.
         * @return A repeated String or an empty string if times is 0
         */
        public static String repeatString(String string, int times) {
            return (times > 0) ? new String(new char[times]).replace("\0", string): "";
        }

    }

}
