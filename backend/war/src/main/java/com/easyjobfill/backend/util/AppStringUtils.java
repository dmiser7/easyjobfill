package com.easyjobfill.backend.util;

/**
 * Application String utilities
 */
public class AppStringUtils {

    public static String createSystemNameFromName(String name) {
        String systemName = name.toLowerCase().replaceAll("[ ]+", " "); // replace all two or more consecutive spaces
        systemName = systemName.toLowerCase().replaceAll("[-]+", " "); // replace all two or more consecutive dashes
        systemName = systemName.toLowerCase().replaceAll("[_]+", " "); // replace all two or more consecutive underscores
        systemName = systemName.replaceAll("[^a-zA-Z0-9-_ ]+", ""); // remove all invalid characters
        systemName = systemName.replaceAll("[ ]", "-"); // replace all spaces
        return systemName.replaceAll("[_]", "-"); // replace all underscores
    }

}
