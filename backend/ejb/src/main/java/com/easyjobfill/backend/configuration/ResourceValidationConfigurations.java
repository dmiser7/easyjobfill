package com.easyjobfill.backend.configuration;

import org.json.JSONException;
import org.json.JSONObject;

/**
 * Resource validation configurations.
 */
public final class ResourceValidationConfigurations {
    protected static final String ID = "resource_validation";
    public static boolean sAreInitialized;

    public static final class User {
        protected static String nameValidCharactersRegex;
        protected static int nameMinimumLength;
        protected static int nameMaximumLength;
        protected static String passwordValidCharactersRegex;
        protected static String passwordSpecialCharactersRegex;
        protected static int passwordMinimumLength;
        protected static int passwordMaximumLength;
        public static String nameValidCharactersRegex() { return nameValidCharactersRegex; }
        public static int nameMinimumLength() { return nameMinimumLength; }
        public static int nameMaximumLength() { return nameMaximumLength; }
        public static String passwordValidCharactersRegex() { return passwordValidCharactersRegex; }
        public static String passwordSpecialCharactersRegex() { return passwordSpecialCharactersRegex; }
        public static int passwordMinimumLength() { return passwordMinimumLength; }
        public static int passwordMaximumLength() { return passwordMaximumLength; }
    }

    public static final class TextEntities {
        protected static String primaryUnallowedWords;
        protected static String secondaryUnallowedWords;
        public static String primaryUnallowedWords() { return primaryUnallowedWords; }
        public static String secondaryUnallowedWords() { return secondaryUnallowedWords; }
    }

    protected static boolean parseFromJson(String json) {
        try {
            JSONObject root = new JSONObject(json);

            JSONObject l1 = root.getJSONObject("user");
            User.nameValidCharactersRegex = l1.getString("nameValidCharactersRegex");
            User.nameMinimumLength = l1.getInt("nameMinimumLength");
            User.nameMaximumLength = l1.getInt("nameMaximumLength");
            User.passwordValidCharactersRegex = l1.getString("passwordValidCharactersRegex");
            User.passwordSpecialCharactersRegex = l1.getString("passwordSpecialCharactersRegex");
            User.passwordMinimumLength = l1.getInt("passwordMinimumLength");
            User.passwordMaximumLength = l1.getInt("passwordMaximumLength");

            l1 = root.getJSONObject("textEntities");
            TextEntities.primaryUnallowedWords = l1.getString("primaryUnallowedWords");
            TextEntities.secondaryUnallowedWords = l1.getString("secondaryUnallowedWords");

            sAreInitialized = true;
        } catch (NullPointerException e) {
            ConfigurationsUtils.logParseNullPointerException(ID, e);
            sAreInitialized = false;
        } catch (JSONException e) {
            ConfigurationsUtils.logParseJSONException(ID, e);
            sAreInitialized = false;
        }
        return sAreInitialized;
    }

    public static boolean areInitialized() {
        return sAreInitialized;
    }

}
