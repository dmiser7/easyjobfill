package com.easyjobfill.backend.base;

public class BackendConstants {
    public static final String ORGANIZATION = "easyJOBFILL";

    public static final String PROJECT_ROOT_DIRECTORY;
    public static final String PROJECT_REMOTE_SERVER_DATA_DIRECTORY;
    public static final String PROJECT_REMOTE_SERVER_DATA_APP_PUBLIC_HTML_DIRECTORY;
    public static final String ENDPOINT_GENERAL_SECRET_AUTHENTICATION_KEY = Secrets.get("EJF_ENDPOINT_GENERAL_SECRET_KEY");
    public static final String ADMIN_AUTHENTICATION_KEY = Secrets.get("EJF_ADMIN_AUTHENTICATION_KEY");

    /**
     * The server
     * <p></p>
     * The value of this variable effects all database connections in the backend.
     */
    // Note that this constant must be assigned after DEVELOPMENT_SERVER_POTENTIAL_ADDRESSES
    public static final Server CONNECTED_SERVER = Server.PRODUCTION;

    static {
        if (CONNECTED_SERVER == Server.LOCAL) {
            PROJECT_ROOT_DIRECTORY = "/home/ajb/easyjobfill";
        } else {
            PROJECT_ROOT_DIRECTORY = "/home/default";
        }
        PROJECT_REMOTE_SERVER_DATA_DIRECTORY = PROJECT_ROOT_DIRECTORY + "/remote-server-data";
        PROJECT_REMOTE_SERVER_DATA_APP_PUBLIC_HTML_DIRECTORY = PROJECT_REMOTE_SERVER_DATA_DIRECTORY + "/app-public/html";
    }

    /**
     * The default address of the development server
     * <p><p>
     * This address will be checked first before the DEVELOPMENT_SERVER_POTENTIAL_ADDRESSES and used if alive or if none
     * of the DEVELOPMENT_SERVER_POTENTIAL_ADDRESSES are. It prevents having to clear the Android application in case
     * none of the development server addresses are alive, however, the commons library must be republished for changes
     * to take effect.
     */
    private static final String LOCAL_SERVER_IP_ADDRESS = "45.89.53.113";

    /**
     * A server
     */
    public enum Server {
        LOCAL("http", LOCAL_SERVER_IP_ADDRESS, LOCAL_SERVER_IP_ADDRESS, 8080),
        DEVELOPMENT("https", "66.42.80.87", "easyjobfill.com", 8443),
        PRODUCTION("https", "66.42.80.87", "easyjobfill.com", 8443);

        private final String mProtocol;
        private String mAddress;
        private String mDomain;
        private final int mPort;

        Server(String protocol, String address, String domain, int port) {
            mProtocol = protocol;
            /*
            if (address.equals("")) {
                mAddress = DEVELOPMENT_SERVER_DEFAULT_ADDRESS;

                if (!isHostAddressReachable(DEVELOPMENT_SERVER_DEFAULT_ADDRESS)) {
                    for (String servDevlAddr : DEVELOPMENT_SERVER_POTENTIAL_ADDRESSES) {
                        if (isHostAddressReachable(servDevlAddr)) {
                            mAddress = servDevlAddr;
                            break;
                        }
                    }
                }
            } else {
                mAddress = address;
            }
             */
            mAddress = address;
            mDomain = domain;
            mPort = port;
        }

        public String getProtocol() {
            return mProtocol;
        }

        public String getAddress() {
            return mAddress;
        }

        public String getDomain() {
            return mDomain;
        }

        public int getPort() {
            return mPort;
        }

        public String getUrl() {
            return mProtocol + "://" + mAddress + ":" + mPort;
        }

    }

    /**
     * Backend development constants
     */
    public static class Development {
        /**
         * Disable session and user authentication.
         */
        public static final boolean DISABLE_AUTHENTICATION = false;
        /**
         * Disable user messaging (SMS and email) when sending verification codes. Instead of it being sent, it will
         * be shown in the server logs.
         */
        public static final boolean DISABLE_VERIFICATION_CODE_USER_MESSAGING = false;
    }

    /**
     * Backend secure data constants
     */
    public static class Features {

        public static boolean ENABLE_CLIENT_LOGS = true;

    }

    /**
     * Backend secure data constants
     */
    public static class SecureData {

        /**
         * A Nexmo SMS messaging service API key
         */
        public static final String NEXMO_API_KEY = "<>";
        public static final String NEXMO_API_SECRET = "<>";
        public static final String NEXMO_PHONE_NUMBER = "<>";

        public static class SupportEmail {
            /**
             * The host of an email account for sending emails
             */
            public static final String EMAIL_HOST = "smtp.office365.com";
            public static final int EMAIL_PORT = 587;
            public static final String EMAIL_USER_NAME = "support@easyjobfill.com";
            public static final String EMAIL_USER_PASSWORD = "<>";
        }

        public static class NotificationsEmail {
            /**
             * The host of an email account for sending emails
             */
            public static final String EMAIL_HOST = "smtp.office365.com";
            public static final int EMAIL_PORT = 587;
            public static final String EMAIL_USER_NAME = "notifications@easyjobfill.com";
            public static final String EMAIL_USER_PASSWORD = Secrets.get("EJF_NOTIFICATIONS_EMAIL_PASSWORD");
        }

        public static final String AGREEMENTS_ENDPOINT_AUTHORIZATION_KEY = Secrets.get("EJF_AGREEMENTS_ENDPOINT_KEY");

        public static final String STRIPE_API_SECRET = Secrets.get("EJF_STRIPE_API_SECRET");

    }

}
