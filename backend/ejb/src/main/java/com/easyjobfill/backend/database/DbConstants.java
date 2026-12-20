package com.easyjobfill.backend.database;

import com.easyjobfill.backend.base.BackendConstants;

/**
 * Database constants
 */
public class DbConstants {

    public static final class SQL {
        public static final String DATABASE_NAME = BackendConstants.ORGANIZATION.toLowerCase() + "_main";
        public static final String USER_NAME = BackendConstants.ORGANIZATION.toLowerCase() + "_public";
        public static final String USER_PASSWORD = null;

        public static class ConfigurationEntities {
            private static final String SCHEMA = "configuration_entities";
            public static final String TBL_CONFIGURATIONS = SCHEMA + ".configurations";
        }

        public static class Authentication {
            private static final String SCHEMA = "authentication";
            public static final String TBL_SESSION_AUTHENTICATION_KEY = SCHEMA + ".session_authentication_key";
            public static final String TBL_USER_ADMIN_AUTHENTICATION_KEY = SCHEMA + ".user_admin_authentication_key";
            public static final String TBL_USER_RECRUITER_AUTHENTICATION_KEY = SCHEMA + ".user_recruiter_authentication_key";
            public static final String TBL_USER_EMPLOYEE_AUTHENTICATION_KEY = SCHEMA + ".user_employee_authentication_key";
            public static final String TBL_USER_SEARCH_FIRM_AUTHENTICATION_KEY = SCHEMA + ".user_search_firm_authentication_key";
        }

        public static class Users {
            private static final String SCHEMA = "users";
            public static final String TBL_USER_RECRUITER = SCHEMA + ".user_recruiter";
            public static final String TBL_USER_EMPLOYEE = SCHEMA + ".user_employee";
            public static final String TBL_USER_SEARCH_FIRM = SCHEMA + ".user_search_firm";
            public static final String TBL_USER_ADMIN_LOG = SCHEMA + ".user_admin_log";
            public static final String TBL_USER_RECRUITER_LOG = SCHEMA + ".user_recruiter_log";
            public static final String TBL_USER_EMPLOYEE_LOG = SCHEMA + ".user_employee_log";
            public static final String TBL_USER_SEARCH_FIRM_LOG = SCHEMA + ".user_search_firm_log";
            public static final String TBL_USER_RECRUITER_FAVORITES = SCHEMA + ".user_recruiter_favorites";
            public static final String TBL_USER_EMPLOYEE_FAVORITES = SCHEMA + ".user_employee_favorites";
            public static final String TBL_USER_SEARCH_FIRM_FAVORITES = SCHEMA + ".user_search_firm_favorites";
            public static final String TBL_USER_RECRUITER_SUBSCRIPTION = SCHEMA + ".user_recruiter_subscription";
        }

        public static class Companies {
            private static final String SCHEMA = "companies";
            public static final String TBL_COMPANY = SCHEMA + ".company";
        }

        public static class Jobs {
            private static final String SCHEMA = "jobs";
            public static final String TBL_JOB = SCHEMA + ".job";
        }

        public static class Candidates {
            private static final String SCHEMA = "candidates";
            public static final String TBL_CANDIDATE = SCHEMA + ".candidate";
        }

        public static class Files {
            private static final String SCHEMA = "files";
            public static final String TBL_FILE_PDF = SCHEMA + ".file_pdf";
        }

        public static class Messages {
            private static final String SCHEMA = "messages";
            public static final String TBL_MESSAGE_THREAD = SCHEMA + ".message_thread";
            public static final String TBL_MESSAGE = SCHEMA + ".message";
        }

        public static class Verification {
            private static final String SCHEMA = "verification";
            public static final String TBL_LOW_LEVEL_SECURITY_PHONE_NUMBER_VERIFICATION_CODE = SCHEMA +
                    ".low_level_security_phone_number_verification_code";
            public static final String TBL_LOW_LEVEL_SECURITY_EMAIL_ADDRESS_VERIFICATION_CODE = SCHEMA +
                    ".low_level_security_email_address_verification_code";
            public static final String TBL_HIGH_LEVEL_SECURITY_PHONE_NUMBER_VERIFICATION_CODE = SCHEMA +
                    ".high_level_security_phone_number_verification_code";
            public static final String TBL_HIGH_LEVEL_SECURITY_EMAIL_ADDRESS_VERIFICATION_CODE = SCHEMA +
                    ".high_level_security_email_address_verification_code";
            public static final String TBL_EMAIL_ADDRESS_VERIFICATION_TOKEN = SCHEMA +
                    ".email_address_verification_token";
            public static final String TBL_VERIFICATION_CODE_REQUESTS = SCHEMA + ".verification_code_requests";
            public static final String TBL_VERIFICATION_TOKEN_REQUESTS = SCHEMA + ".verification_token_requests";
        }

    }

}
