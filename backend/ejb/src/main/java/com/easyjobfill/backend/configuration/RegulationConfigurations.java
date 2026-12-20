package com.easyjobfill.backend.configuration;

import org.json.JSONException;
import org.json.JSONObject;

/**
 * Regulation configurations
 */
public final class RegulationConfigurations {
    protected static final String ID = "regulations";
    public static boolean sAreInitialized;

    public static final class Internal {

        public static final class State {
            protected static int minimumApplicationVersionCode;
            protected static String minimumApplicationVersionName;
            public static int minimumApplicationVersionCode() { return minimumApplicationVersionCode; }
            public static String minimumApplicationVersionName() { return minimumApplicationVersionName; }
        }

        public static final class Authentication {
            protected static long userTokenLifetimeMs;
            public static long userTokenLifetimeMs() { return userTokenLifetimeMs; }
        }

    }

    public static final class UserAccount {
        protected static long changeUserNameMinimumInterval;
        public static long changeUserNameMinimumInterval() { return changeUserNameMinimumInterval; }
    }

    protected static boolean parseFromJson(String json) {
        try {
            JSONObject root = new JSONObject(json);

            JSONObject l1 = root.getJSONObject("internal");
            JSONObject l2 = l1.getJSONObject("state");
            Internal.State.minimumApplicationVersionCode = l2.getInt("minimumApplicationVersionCode");
            Internal.State.minimumApplicationVersionName = l2.getString("minimumApplicationVersionName");
            l2 = l1.getJSONObject("authentication");
            Internal.Authentication.userTokenLifetimeMs = Long.parseLong(l2.getString("userTokenLifetimeMs"));

            l1 = root.getJSONObject("userAccount");
            UserAccount.changeUserNameMinimumInterval = Long.parseLong(l1.getString(
                    "changeUserNameMinimumInterval"));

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
