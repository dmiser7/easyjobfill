package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.authentication.UserAuthentication;
import com.easyjobfill.backend.base.BackendConstants;
import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.model.User;
import com.easyjobfill.backend.util.*;
import com.easyjobfill.backend.validation.UserValidator;
import org.json.JSONArray;
import org.json.JSONObject;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.*;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.Response;
import java.io.IOException;
import java.sql.*;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.*;
import static com.easyjobfill.backend.rest.ClientGeneralEndpointsRequestError.TYPE.INVALID_RESOURCE;
import static com.easyjobfill.backend.rest.ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION;

/**
 * The users endpoint
 */
@Path("/users")
public class UsersEndpoint {
    private static final Logger LOGGER = new Logger(UsersEndpoint.class);

    /**
     * The user minimum log out-log in interval
     */
    private static final int USER_MINIMUM_LOG_OUT_LOG_IN_INTERVAL = 6500;
    /**
     * The time allowed to verify a user account before the user is prevented from logging in again.
     */
    private static final int MINIMUM_ACCOUNT_INACTIVE_VERIFICATION_TIME = TimeUnits.ONE_DAY * 4;

    /**
     * User identity entities
     */
    public enum USER_IDENTITY_ENTITIES {
        NAME("name", "username"),
        PHONE_NUMBER("phone_number", "phone number"),
        EMAIL_ADDRESS("email_address", "email address");

        private String sqlRepresentation;
        private String clientRepresentation;

        USER_IDENTITY_ENTITIES(String sqlRepresentation, String clientRepresentation) {
            this.sqlRepresentation = sqlRepresentation;
            this.clientRepresentation = clientRepresentation;
        }

        public String getSqlRepresentation() {
            return sqlRepresentation;
        }
        public String getClientRepresentationString() {
            return clientRepresentation;
        }

        @Override
        public String toString() {
            return super.toString().toLowerCase();
        }
    }

    public static class LoginRequest {
      public String userPhoneNumberEmailAddressOrName;
      public String userPassword;
      public String adminAuthenticationKey;
    }

    /**
     * Log in a recruiter or employee user in a company and get the user's log in data.
     */
    @POST @Path("/{userAccountType: (admin|recruiter|employee|search_firm)}/log_in")
    @Produces("application/json")
    public Response logInUserAndGetUserDataRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                                   @PathParam("userAccountType") String userAccountTypeStrn,
                                                   @QueryParam("expoPushNotificationsToken") String expoPushNotificationsToken,
                                                   LoginRequest request) {
        LOGGER.trace("Endpoint: logInUserAndGetUserDataRequest");
        if (!EndpointRequestAuthenticationUtils.isClientSessionTokenValid(reqs, hh)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "Session token invalid.")));
        } else if (request.userPhoneNumberEmailAddressOrName == null || request.userPhoneNumberEmailAddressOrName.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Log in and get user request: Parameter \"userPhoneNumberEmailAddressOrName\" null or empty.")));
        }
        if (request.adminAuthenticationKey != null && !request.adminAuthenticationKey.equals("")) {
            if (!request.adminAuthenticationKey.equals(BackendConstants.ADMIN_AUTHENTICATION_KEY)) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                        "Log in and get user request: Parameter \"adminAuthenticationKey\" invalid.")));
            }
        } else {
            if (request.userPassword == null || request.userPassword.trim().equals("")) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                        "Log in and get user request: Parameter \"userPassword\" null or empty.")));
            }
        }
        // Note: Expo push notifications token will be null for the website
        //else if (expoPushNotificationsToken == null || expoPushNotificationsToken.equals("")) {
        //    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
        //            EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
        //                    new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
        //                            "Log in and get user request: Parameter \"expoPushNotificationsToken\" null or empty.")));
        //}

        Connection conn;
        try {
            conn = SQLManager.getConnection(false);
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to get SQL connection in logInUserAndGetUserDataRequest(): {}", e.toString())));
        }

        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        String userLogTable = null;
        if (userAccountType == User.AccountType.ADMIN) {
            userLogTable = DbConstants.SQL.Users.TBL_USER_ADMIN_LOG;
        } else {
            if (userAccountType == User.AccountType.RECRUITER) {
                userLogTable = DbConstants.SQL.Users.TBL_USER_RECRUITER_LOG;
            } else if (userAccountType == User.AccountType.EMPLOYEE) {
                userLogTable = DbConstants.SQL.Users.TBL_USER_EMPLOYEE_LOG;
            } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                userLogTable = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM_LOG;
            }
        }

        JSONObject userJsonObje;
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        long userId;
        try {
            boolean isAdminAuthKeyPresent = request.adminAuthenticationKey != null && !request.adminAuthenticationKey.trim().equals("");
            userJsonObje = executeLogInAndGetUserQuery(userAccountType, request.userPhoneNumberEmailAddressOrName, request.userPassword, isAdminAuthKeyPresent, conn);

            if (userJsonObje == null) {
                conn.commit();
                // MUST close the connection here. Otherwise, a connection leak WILL occur."
                SQLManager.closeQuietly(conn);
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.INVALID_CREDENTIALS,
                                "The provided credentials are invalid or please make sure that you selected the correct account type.", getUserIdentityEntity(
                                  request.userPhoneNumberEmailAddressOrName).getClientRepresentationString())));
            }

            userId = userJsonObje.getLong("id");

            // Wait a minimum log out-log in interval to ensure user data in the Cassandra database has been synced
            // across nodes. Note: This does not apply if the user logs in from another device while still being
            // logged in on one device. (This feature should be added in the future.)
            // TODO: The thread sleeping/scheduling process still has to be implemented.
            // A scheduler should be used as described at
            // https://stackoverflow.com/a/8202580 and https://stackoverflow.com/a/16178252. For now, a
            // MINIMUM_INTERVAL_NOT_ELAPSED error is returned and the thread sleeping operation is implemented in
            // the client application.
            prepStmt = conn.prepareStatement("SELECT logged_out_at FROM " + userLogTable + " WHERE user_id = ?");
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();
            if (reslSet.next()) {
                Date logdOutAt = reslSet.getTimestamp("logged_out_at", DateUtils.getUTCCalendar());
                if (logdOutAt != null) {
                    if (System.currentTimeMillis() - logdOutAt.getTime() < USER_MINIMUM_LOG_OUT_LOG_IN_INTERVAL) {
                        conn.commit();
                        SQLManager.closeQuietly(conn);
                        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                                new CommonResponseBody(new ClientGeneralEndpointsRequestError(
                                        ClientGeneralEndpointsRequestError.TYPE.MINIMUM_INTERVAL_NOT_ELAPSED,
                                        "The minimum log out-log in interval has not elapsed.")));
                    }
                }
            }

            /*if (!userJsonObje.getBoolean("is_verified") &&
                    ( System.currentTimeMillis() -
                            DateUtils.fromIso8601(userJsonObje.getString("created_at")).getTime() ) >=
                            MINIMUM_ACCOUNT_INACTIVE_VERIFICATION_TIME) {

                conn.commit();
                SQLManager.closeQuietly(conn);
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        new CommonResponseBody(new ClientGeneralEndpointsRequestError(
                                ClientGeneralEndpointsRequestError.TYPE.NOT_VERIFIED,
                                "This account has not been verified.")));
            }*/
        } catch (SQLException e) {
            SQLManager.closeQuietly(conn);
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in #logInUserAndGetUserDataRequest(): {}",
                                    e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
            // Do not close the connection here as it will prevent the remaining code from accessing it.
        }

        JSONObject rootJsonObje = new JSONObject();
        try {
            userJsonObje = finalizeUserJsonObject(userJsonObje);
            if (userAccountType != User.AccountType.ADMIN) {
                userJsonObje.put("favorites", UserFavoritesEndpoint.executeGetUserFavoritesQuery(conn, userId, userAccountType));
            }
            if (userAccountType == User.AccountType.RECRUITER) {
                JSONObject jsonObje = UserRecruiterSubscriptionsEndpoint.executeGetUserRecruiterSubscriptionJsonObjectQuery(conn, userId);
                userJsonObje.put("subscription", jsonObje);
            } else if (userAccountType == User.AccountType.EMPLOYEE || userAccountType == User.AccountType.SEARCH_FIRM) {
                userJsonObje.put("company", CompaniesEndpoint.executeGetCompanyByUserIdQuery(conn, userAccountType, userId));
            }

            if (userAccountType == User.AccountType.ADMIN) {
                rootJsonObje.put("allApplicationUsers", executeGetAllUsersQuery(conn));
            }

            executeUpdateUserGeneralLogQueries(conn, userAccountType, userJsonObje, expoPushNotificationsToken);
        } catch (SQLException | IllegalStateException e) {
            try {
                conn.commit();
            } catch (SQLException throwables) {
                throwables.printStackTrace();
            }
            SQLManager.closeQuietly(conn);
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute second set of queries in #logInUserAndGetUserDataRequest(): {}",
                                    e.toString())));
        }

        try {
            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to commit queries in logInUserAndGetUserDataRequest(): {}",
                                    e.toString())));
        } finally {
            SQLManager.closeQuietly(conn);
        }

        if (userAccountType == User.AccountType.ADMIN) {
            userJsonObje.put("adminAuthenticationKey", BackendConstants.ADMIN_AUTHENTICATION_KEY);
        }

        String[] tokenAndCrtdAt = UserAuthentication.createToken(userJsonObje, userAccountType);
        rootJsonObje.put("user", userJsonObje);
        rootJsonObje.put("token", tokenAndCrtdAt[0]);
        rootJsonObje.put("token_created_at", DateUtils.toIso8601NoMillis(new Date(Long.parseLong(tokenAndCrtdAt[1]))));
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    /**
     * Get a user's data by token request. This is only used in the app to refresh the user's data, in case updated
     * information is needed, like a subscription was cancelled recently. (Note: User's can be logged in for days or
     * longer).
     */
    @GET @Path("/{userId}/{userAccountType: (recruiter|employee|search_firm)}/get_data")
    @Produces("application/json")
    public Response getUserDataByUserTokenRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                                  @PathParam("userId") long userId,
                                                  @PathParam("userAccountType") String userAccountTypeStrn,
                                                   @QueryParam("expoPushNotificationsToken") String expoPushNotificationsToken) {
        LOGGER.trace("Endpoint: getUserDataByUserTokenRequest");
        if (!EndpointRequestAuthenticationUtils.isClientSessionTokenValid(reqs, hh)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "Session token invalid.")));
        }
        // Note: Expo push notifications token will be null for the website
        //else if (expoPushNotificationsToken == null || expoPushNotificationsToken.equals("")) {
        //    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
        //            EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
        //                    new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
        //                            "Log in and get user request: Parameter \"expoPushNotificationsToken\" null or empty.")));
        //}

        Connection conn;
        try {
            conn = SQLManager.getConnection(false);
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to get SQL connection in getUserDataByUserTokenRequest(): {}", e.toString())));
        }

        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());

        JSONObject userJsonObje;
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try {
            userJsonObje = executeLogInAndGetUserQueryByUserId(userId, userAccountType, conn);
            if (userJsonObje == null) {
                // Must commit the connection before returning, not close it.
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        new CommonResponseBody(new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                "User with ID \"{}\" not found.", userId)));
            }
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in getUserDataByUserTokenRequest(): {}",
                                    e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
            // Do not close the connection here as it will prevent the remaining code from accessing it.
        }

        JSONObject rootJsonObje = new JSONObject();
        try {
            /*
            Important:
                This request must return the same data as the log in request as this data will be used as the log in
                data in the app.
             */
            userJsonObje = finalizeUserJsonObject(userJsonObje);
            userJsonObje.put("favorites", UserFavoritesEndpoint.executeGetUserFavoritesQuery(conn, userId, userAccountType));
            if (userAccountType == User.AccountType.RECRUITER) {
                JSONObject jsonObje = UserRecruiterSubscriptionsEndpoint.executeGetUserRecruiterSubscriptionJsonObjectQuery(conn, userId);
                userJsonObje.put("subscription", jsonObje);
            } else {
                userJsonObje.put("company", CompaniesEndpoint.executeGetCompanyByUserIdQuery(conn, userAccountType, userId));
            }

            if (userAccountType == User.AccountType.ADMIN) {
                rootJsonObje.put("companies", CompaniesEndpoint.executeGetAllCompaniesQuery(conn));
            }

            executeUpdateUserGeneralLogQueries(conn, userAccountType, userJsonObje, expoPushNotificationsToken);
        } catch (SQLException | IllegalStateException e) {
            try {
                conn.commit();
            } catch (SQLException throwables) {
                throwables.printStackTrace();
            }
            SQLManager.closeQuietly(conn);
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in getUserDataByUserTokenRequest(): {}",
                                    e.toString())));
        }

        try {
            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to commit queries in getUserDataByUserTokenRequest(): {}",
                                    e.toString())));
        } finally {
            SQLManager.closeQuietly(conn);
        }

        String[] tokenAndCrtdAt = UserAuthentication.createToken(userJsonObje, userAccountType);
        rootJsonObje.put("user", userJsonObje);
        rootJsonObje.put("token", tokenAndCrtdAt[0]);
        rootJsonObje.put("token_created_at", DateUtils.toIso8601NoMillis(new Date(Long.parseLong(tokenAndCrtdAt[1]))));
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    /**
     * Log out a user.
     * @param userId The ID of the user
     */
    @POST @Path("/{userId}/log_out")
    @Produces("application/json")
    public Response logOutUserRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                      @PathParam("userId") long userId) {
        LOGGER.trace("Endpoint: logOutUserRequest");
        User.AccountType userAccountType = User.AccountType.RECRUITER;
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) { // to do: user account type
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        }

        String userLogTable = null;
        if (userAccountType == User.AccountType.RECRUITER) {
            userLogTable = DbConstants.SQL.Users.TBL_USER_RECRUITER_LOG;
        } else if (userAccountType == User.AccountType.EMPLOYEE) {
            userLogTable = DbConstants.SQL.Users.TBL_USER_EMPLOYEE_LOG;
        } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
            userLogTable = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM_LOG;
        }

        PreparedStatement prepStmt = null;
        try (Connection conn = SQLManager.getConnection(true)) {
            prepStmt = conn.prepareStatement("UPDATE " + userLogTable +
                    " SET logged_out_at = '" + DateUtils.toIso8601(new Date()) + "' WHERE user_id = ?");
            prepStmt.setLong(1, userId);
            prepStmt.executeUpdate();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute update query on table {} in logOutUserRequest(): {}",
                                    userLogTable, e.toString())));
        } finally {
            SQLManager.closeQuietly(prepStmt);
        }
        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("status", "OK");
        rootJsonObje.put("message", "User " + userId + " logged out.");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    /**
     * Check if a user is verified request.
     * @param userId The ID of the user
     */
    @GET @Path("/{userId}/is_verified")
    @Produces("application/json")
    public Response checkIfUserIsVerifiedRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                                 @PathParam("userId") long userId) {
        LOGGER.trace("Endpoint: checkIfUserIsVerifiedRequest");
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, User.AccountType.RECRUITER)) { // to do
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        }

        JSONObject userJsonObje;
        try (Connection conn = SQLManager.getConnection(true)) {
            userJsonObje = executeGetUserByIdQuery(conn, userId, User.AccountType.RECRUITER, new String[] { "is_verified" }); // to od
            if (userJsonObje == null) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        new CommonResponseBody(new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                "User with ID \"{}\" not found.", userId)));
            }
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in checkIfUserIsVerifiedRequest(): {}",
                                    e.toString())));
        }
        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                new String[] { (userJsonObje.getBoolean("is_verified")) ? "true" : "false" }));
    }

    // TODO: Create a single @PUT user method by making it allow an options user password as a query parameter.

    /**
     * Where a new user first came from (sent by the website at sign-up), for the admin's sign-up numbers.
     * Saved on its own connection and never allowed to fail the sign-up.
     */
    private static void saveSignupAttribution(long userId, User.AccountType accountType, JSONObject source) {
        if (source == null) {
            return;
        }
        try (Connection conn = SQLManager.getConnection(true);
             PreparedStatement prepStmt = conn.prepareStatement(
                     "INSERT INTO users.signup_attribution (user_id, account_type, source, campaign, landing_path, referrer)" +
                     " VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (user_id, account_type) DO NOTHING")) {
            prepStmt.setLong(1, userId);
            prepStmt.setString(2, accountType.name().toLowerCase());
            prepStmt.setString(3, clipText(source.optString("source", "direct"), 120));
            prepStmt.setString(4, clipText(source.optString("campaign", ""), 120));
            prepStmt.setString(5, clipText(source.optString("landingPath", ""), 300));
            prepStmt.setString(6, clipText(source.optString("referrer", ""), 300));
            prepStmt.executeUpdate();
        } catch (Exception e) {
            LOGGER.warn("Could not save sign-up source for user " + userId + ": " + e);
        }
    }

    private static String clipText(String value, int max) {
        if (value == null) return "";
        String v = value.trim();
        return v.length() > max ? v.substring(0, max) : v;
    }

    /**
     * Add and log in a user and get user log in data.
     */
    @POST @Path("/{userAccountType: (recruiter|employee|search_firm)}")
    @Produces("application/json")
    public Response addAndLogInUserAndGetUserDataRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                                         @PathParam("userAccountType") String userAccountTypeStrn,
                                                         String requestBody) {
        LOGGER.trace("Endpoint: addAndLogInUserAndGetUserDataRequest");
        if (!EndpointRequestAuthenticationUtils.isClientSessionTokenValid(reqs, hh)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "Session token invalid.")));
        }

        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        JSONObject requestBodyJsonObject = new JSONObject(requestBody);

        // JSON object "other" will not be sent by the website.
        //if (!requestBodyJsonObject.has("other")) {
        //    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
        //            EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
        //                    new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
        //                            "Add and log in user request: Request JSON body does not contain object \"other\".")));
        //}

        JSONObject reqsBodyOtherJsonObje = null;
        if (requestBodyJsonObject.has("other")) {
            reqsBodyOtherJsonObje = requestBodyJsonObject.getJSONObject("other");
        }
        // Emulators aren't able to obtain an Expo push notification so we won't check if it's null.
        //if (!reqsBodyOtherJsonObje.has("expoPushNotificationsToken") || reqsBodyOtherJsonObje.isNull("expoPushNotificationsToken") ||
        //        reqsBodyOtherJsonObje.getString("expoPushNotificationsToken").equals("")) {
        //    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
        //            EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
        //                    new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
        //                            "Add and log in user request: Key \"expoPushNotificationsToken\" in \"other\" JSON object does not exist or is null.")));
        //}

        JSONObject reqstBodyCompanyJsonObje = null;
        if (userAccountType == User.AccountType.EMPLOYEE || userAccountType == User.AccountType.SEARCH_FIRM) {
            if (!requestBodyJsonObject.has("company")) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                        "Add and log in user request: Request JSON body does not contain object \"company\".")));
            }

            reqstBodyCompanyJsonObje = requestBodyJsonObject.getJSONObject("company");
            if (!reqstBodyCompanyJsonObje.has("name") || !reqstBodyCompanyJsonObje.has("numberOfEmployeesRange")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Add and log in user request: Key \"name\" or \"numberOfEmployeesRange\" in \"company\" JSON object does not exist.")));
            }
        }

        User user = null;
        try {
            user = SerializeUtils.deserialize(requestBodyJsonObject.getJSONObject("user"), User.class);
        } catch (IOException e) {
            throw new RuntimeException(e);
        }

        // Note: The connection used for this insert user query cannot be reused for the log in query because the log in
        // query depends on database data created by triggers run after a user has been inserted.
        CommonResponseBody commRespBody = executeInsertUserQuery(userAccountType, user);
        if (commRespBody.getEndpointsRequestError() instanceof ClientFatalEndpointsRequestError) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor
                            .processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh, (
                                    ClientFatalEndpointsRequestError) commRespBody.getEndpointsRequestError()));
        } else if (commRespBody.getEndpointsRequestError() instanceof ServerFatalEndpointsRequestError) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor
                            .processServerFatalEndpointsRequestErrorAndGetCommonResponseBody((
                                    ServerFatalEndpointsRequestError) commRespBody.getEndpointsRequestError()));
        } else if (commRespBody.getEndpointsRequestError() != null) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(commRespBody);
        }

        try (Connection conn = SQLManager.getConnection(false)) {
            JSONObject rootJsonObje = new JSONObject();
            JSONObject userJsonObje = executeLogInAndGetUserQuery(userAccountType, user.getName(), user.getPassword(), conn);
            long userId = userJsonObje.getLong("id");
            JSONObject userFavoritesJsonObje = UserFavoritesEndpoint.executeGetUserFavoritesQuery(conn, userId, userAccountType);
            rootJsonObje.put("user", finalizeUserJsonObject(userJsonObje));
            rootJsonObje.put("token", UserAuthentication.createToken(userJsonObje, userAccountType)[0]);
            userJsonObje.put("favorites", userFavoritesJsonObje);

            executeUpdateUserGeneralLogQueries(conn, userAccountType, userJsonObje, reqsBodyOtherJsonObje == null ? null : reqsBodyOtherJsonObje.getString("expoPushNotificationsToken"));

            if (reqstBodyCompanyJsonObje != null) {
                CompaniesEndpoint.executeInsertCompanyQuery(conn, reqstBodyCompanyJsonObje.getString("name"),
                        user.getEmailAddress(), user.getPhoneNumber(),
                        reqstBodyCompanyJsonObje.getString("numberOfEmployeesRange"), userAccountType, userId);
            }

            if (userAccountType == User.AccountType.RECRUITER) {
                JSONObject jsonObje = UserRecruiterSubscriptionsEndpoint.executeGetUserRecruiterSubscriptionJsonObjectQuery(conn, userId);
                userJsonObje.put("subscription", jsonObje);
            }
            if (userAccountType == User.AccountType.RECRUITER) {
//                JSONArray jsonArray = CompaniesEndpoint.executeGetCompaniesForAssignedUserRecruiterIdQuery(conn, userId);
//                userJsonObje.put("assignedCompanies", jsonArray);
            } else {
                if (reqstBodyCompanyJsonObje != null) {
                    userJsonObje.put("company", CompaniesEndpoint.executeGetCompanyByUserIdQuery(conn, userAccountType, userId));
                }
            }

            conn.commit();
            saveSignupAttribution(userId, userAccountType, requestBodyJsonObject.optJSONObject("signupSource"));
            return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
        } catch (SQLException | IllegalStateException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in addAndLogInUserAndGetUserDataRequest():" +
                                            " {}", e.toString())));
        }
    }

    /**
     * Search for a user by name.
     * @param searchQuery The partial name of a user (case-insensitive)
     */
    @GET @Path("/search_by_name/{searchQuery}/{userId}/{userAccountType}")
    @Produces("application/json")
    public Response searchUsersByNameRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                             @PathParam("searchQuery") String searchQuery,
                                             @PathParam("userId") long userId,
                                             @PathParam("userAccountType") String userAccountTypeStrn) {
        LOGGER.trace("Endpoint: searchUsersByNameRequest");
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        } else if (searchQuery == null || searchQuery.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Search users by name request: Parameter \"searchQuery\" null or empty.")));
        }

        JSONObject respJsonObje = new JSONObject();
        try (Connection conn = SQLManager.getConnection(true)) {
            JSONArray usersJsonArray = executeSearchUsersByNameQuery(conn, userAccountType, searchQuery);
            respJsonObje.put("users", usersJsonArray);
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in searchUsersByNameRequest(): {}", e.toString())));
        }

        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respJsonObje);
    }

    /**
     * Helper to check if the value of a column in the user table exists.
     * @param searchQuery Value to check
     */
    private static JSONArray executeSearchUsersByNameQuery(Connection connection, User.AccountType userAccountType, String searchQuery) throws SQLException {
        final boolean SEARCH_ONLY_USERS_WHO_HAVE_SUBMITTED_CANDIDATES_FOR_EMPLOYEE = false;
        String searchQueryFrmtd = searchQuery.trim().replaceAll("[\s]{2,}", " ");
        if (searchQueryFrmtd.length() == 0) {
            return new JSONArray();
        }
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try {
            if (SEARCH_ONLY_USERS_WHO_HAVE_SUBMITTED_CANDIDATES_FOR_EMPLOYEE &&
                    (userAccountType == User.AccountType.EMPLOYEE || userAccountType == User.AccountType.SEARCH_FIRM)) {
                // to do:
                //     -Query employee users company ID
                //     -Search all candidates where company ID is in column submitted_to_job_company_ids
                //     -Loop through the candidates and get all the recruiters that submitted them.
                //     -Use the search index to filter out the recruiters by name
                String statement = "";
            } else {
                String[] searchQueryWords = searchQueryFrmtd.split(" ");
                StringBuilder whereClause = new StringBuilder();
                for (String searchQueryWord : searchQueryWords) {
                    whereClause.append(" first_name ILIKE '%").append(searchQueryWord).append("%' OR");
                }
                for (String searchQueryWord : searchQueryWords) {
                    whereClause.append(" last_name ILIKE '%").append(searchQueryWord).append("%' OR");
                }
                String whereClauseStrn = whereClause.substring(0, whereClause.length() - 3);
                String[] tableNames = new String[2];
                if (userAccountType == User.AccountType.RECRUITER) {
                    tableNames[0] = DbConstants.SQL.Users.TBL_USER_EMPLOYEE;
                    tableNames[1] = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM;
                } else if (userAccountType == User.AccountType.EMPLOYEE) {
                    tableNames[0] = DbConstants.SQL.Users.TBL_USER_RECRUITER;
                } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                    tableNames[0] = DbConstants.SQL.Users.TBL_USER_RECRUITER;
                }
                JSONArray usersJsonArray = new JSONArray();
                for (int i = 0; i < tableNames.length; i++) {
                    if (tableNames[i] != null) {
                        String statement = "SELECT row_to_json(sq) FROM (SELECT id,first_name,last_name FROM " + tableNames[i] +
                                " WHERE " + whereClauseStrn + ") sq;";
                        prepStmt = connection.prepareStatement(statement);
                        reslSet = prepStmt.executeQuery();
                        while (reslSet.next()) {
                            JSONObject userJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                            userJsonObje.put("accountType", User.AccountType.getFromDatabaseTableName(tableNames[i]).getJsonKeyName());
                            long queriedUserId = userJsonObje.getLong("id");
                            //if (BackendConstants.CONNECTED_SERVER == BackendConstants.Server.LOCAL || queriedUserId > 40) { // Users with IDs lower than 40 are test accounts.
                            usersJsonArray.put(finalizeUserJsonObject(userJsonObje));
                            //}
                        }
                    }
                }
                return usersJsonArray;
            }
            return null;
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
    }

    /**
     * See {@link #executeLogInAndGetUserQuery(User.AccountType, String, String, boolean, Connection)}.
     */
    private static JSONObject executeLogInAndGetUserQuery(User.AccountType userAccountType,
                                                          String userPhoneNumberEmailAddressOrName, String userPassword,
                                                          Connection connection) throws SQLException {
        return executeLogInAndGetUserQuery(userAccountType, userPhoneNumberEmailAddressOrName, userPassword, false, connection);
    }

    /**
     * Execute a log in and get user query. Note: This method does not update the user authentication key. That is done
     * separately in the code.
     * @param userPhoneNumberEmailAddressOrName The user phone number, email address or name
     * @param userPassword The FencedIn user account password
     * @param connection The SQL connection to use or null to create one
     * @return A finalized user query SQL row JSON or null if the log in credentials are invalid
     * @throws SQLException If the SQL query fails
     */
    private static JSONObject executeLogInAndGetUserQuery(User.AccountType userAccountType,
                                                          String userPhoneNumberEmailAddressOrName, String userPassword,
                                                          boolean isLogInWithAdminAuthorization,
                                                          Connection connection) throws SQLException {
        USER_IDENTITY_ENTITIES userIdntEntt = getUserIdentityEntity(userPhoneNumberEmailAddressOrName);
        String sqlLogInMethod = userIdntEntt.toString().replaceAll(" ", "_");

        if (sqlLogInMethod.equals("phone_number")) {
            userPhoneNumberEmailAddressOrName = userPhoneNumberEmailAddressOrName.replaceAll("[^\\d]", "");
        }

        Connection usedConn = connection;
        if (connection == null) {
            usedConn = SQLManager.getConnection(true);
        }

        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try {
            if (isLogInWithAdminAuthorization) {
                String table = null;
                if (userAccountType == User.AccountType.RECRUITER) {
                    table = DbConstants.SQL.Users.TBL_USER_RECRUITER;
                } else if (userAccountType == User.AccountType.EMPLOYEE) {
                    table = DbConstants.SQL.Users.TBL_USER_EMPLOYEE;
                } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                    table = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM;
                }
                prepStmt = usedConn.prepareStatement("SELECT row_to_json(sq) FROM (SELECT * FROM " + table + " WHERE " + sqlLogInMethod + " = ? AND deleted_at IS NULL) AS sq");
                prepStmt.setString(1, userPhoneNumberEmailAddressOrName);
                reslSet = prepStmt.executeQuery(); // TODO: Limit ResultSet to one result
            } else {
                String logInFunctionName = "log_in_user_" + userAccountType.toString().toLowerCase() + "_by_" + sqlLogInMethod;
                prepStmt = usedConn.prepareStatement("SELECT row_to_json(sq) FROM (SELECT * FROM " + logInFunctionName +
                        "(?, ?) WHERE deleted_at IS NULL) AS sq");
                prepStmt.setString(1, userPhoneNumberEmailAddressOrName);
                prepStmt.setString(2, userPassword);
                reslSet = prepStmt.executeQuery(); // TODO: Limit ResultSet to one result
            }

            if (reslSet.next()) {
                JSONObject rowToJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                rowToJsonObje.put("accountType", userAccountType.getJsonKeyName());
                SQLManager.closeAllQuietly(reslSet, prepStmt);
                return rowToJsonObje;
            } else {
                SQLManager.closeAllQuietly(reslSet, prepStmt);
                return null;
            }
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
            if (connection == null) {
                SQLManager.closeQuietly(usedConn);
            }
        }
    }

    /**
     * Execute a log in and get user query by user ID. Note: This method does not update the user authentication key.
     * That is done separately in the code.
     * @param userId The ID of the user
     * @param connection SQL connection to use; null to create one
     * @throws SQLException If the query statement fails
     */
    protected static JSONObject executeLogInAndGetUserQueryByUserId(long userId, User.AccountType userAccountType, Connection connection) throws SQLException {
        Connection usedConn = connection;
        ResultSet reslSet = null;

        if (connection == null) {
            usedConn = SQLManager.getConnection(true);
        }

        String tableName = null;
        if (userAccountType == User.AccountType.RECRUITER) {
            tableName = DbConstants.SQL.Users.TBL_USER_RECRUITER;
        } else if (userAccountType == User.AccountType.EMPLOYEE) {
            tableName = DbConstants.SQL.Users.TBL_USER_EMPLOYEE;
        } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
            tableName = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM;
        }
        try (PreparedStatement prepStmt = usedConn.prepareStatement("SELECT row_to_json(sq) FROM (SELECT * FROM " +
                tableName + " WHERE id = ?) sq;")) {
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();

            if (reslSet.next()) {
                JSONObject rowToJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                rowToJsonObje.put("accountType", userAccountType.getJsonKeyName());
                SQLManager.closeQuietly(prepStmt);
                return finalizeUserJsonObject(rowToJsonObje);
            } else {
                SQLManager.closeQuietly(prepStmt);
                return null;
            }
        } finally {
            SQLManager.closeQuietly(reslSet);
            if (connection == null) {
                SQLManager.closeQuietly(usedConn);
            }
        }
    }

    /**
     * Execute a log in and get user query by user name. Note: This method does not update the user authentication key.
     * That is done separately in the code.
     * @throws SQLException If the SQL query fails
     */
    private static JSONObject executeLogInAndGetUserQueryByUserName(String userName, String userPassword, User.AccountType userAccountType,
                                                                    Connection connection) throws SQLException {
        ResultSet reslSet = null;
        try (PreparedStatement prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM (SELECT * FROM log_in_user_" + userAccountType.toString().toLowerCase() + "_by_name(?, ?)) AS sq")) {
            prepStmt.setString(1, userName);
            prepStmt.setString(2, userPassword);
            reslSet = prepStmt.executeQuery();

            if (reslSet.next()) {
                JSONObject rowToJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                rowToJsonObje.put("accountType", userAccountType.getJsonKeyName());
                SQLManager.closeQuietly(prepStmt);
                return finalizeUserJsonObject(rowToJsonObje);
            } else {
                SQLManager.closeQuietly(prepStmt);
                return null;
            }
        } catch (SQLException e) {
            throw new SQLException("Failed to execute log in and get user query executeLogInAndGetUserQueryByUserName(): " + e);
        } finally {
            SQLManager.closeQuietly(reslSet);
        }
    }

    /**
     * Execute the update user general log queries.
     * @param userJsonObject The JSON object of the user to query log in data against
     * @param connection The SQL connection to use
     * @throws SQLException If the SQL query fails
     * @throws IllegalStateException If the CQL query returned a null ResultSet
     */
    private static void executeUpdateUserGeneralLogQueries(Connection connection, User.AccountType userAccountType,
                                                           JSONObject userJsonObject, String expoPushNotificationsToken) throws SQLException, IllegalStateException {
        long userId = userJsonObject.getLong("id");
        String userLogTable = null;
        if (userAccountType == User.AccountType.ADMIN) {
            userLogTable = DbConstants.SQL.Users.TBL_USER_ADMIN_LOG;
        } else if (userAccountType == User.AccountType.RECRUITER) {
            userLogTable = DbConstants.SQL.Users.TBL_USER_RECRUITER_LOG;
        } else if (userAccountType == User.AccountType.EMPLOYEE) {
            userLogTable = DbConstants.SQL.Users.TBL_USER_EMPLOYEE_LOG;
        } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
            userLogTable = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM_LOG;
        }
        String query = "UPDATE " + userLogTable + " SET logged_in_at = '" + DateUtils.toIso8601(new Date()) + "'";
        if (expoPushNotificationsToken != null) {
            query += ", expo_push_notifications_token = ?";
        }
        query += " WHERE user_id = ?";
        try (PreparedStatement prepStmt = connection.prepareStatement(query)) {
            int index = 1;
            if (expoPushNotificationsToken != null) {
                prepStmt.setString(index++, expoPushNotificationsToken);
            }
            prepStmt.setLong(index++, userId);
            prepStmt.executeUpdate();
        }
    }

    /**
     * Finalize the user JSON object.
     * @param userJsonObje Row JSON of user account.
     */
    public static JSONObject finalizeUserJsonObject(JSONObject userJsonObje) {
        userJsonObje.remove("name");
        userJsonObje.remove("passw_hash");
        userJsonObje.remove("birth_date");
        userJsonObje.remove("assigned_company_ids");
        // Keep when the account was created (the website uses it for plan rules).
        if (userJsonObje.has("created_at") && !userJsonObje.has("account_created_at")) {
            userJsonObje.put("account_created_at", userJsonObje.get("created_at"));
        }
        userJsonObje.remove("created_at");
        userJsonObje.remove("is_verified");
        JsonUtils.FormatUtils.formatKeysToCamelCase(userJsonObje);
        return userJsonObje;
    }

    /**
     * Same as {@link #executeGetUserByIdQuery(Connection, long, User.AccountType, String[])} except with default columns.
     */
    protected static JSONObject executeGetUserByIdQuery(Connection connection, long userId, User.AccountType accountType) throws SQLException {
        return executeGetUserByIdQuery(connection, userId, accountType, new String[] { "id", "name", "email_address", "phone_number", "first_name", "last_name" });
    }

    /**
     * Same as {@link #executeGetUserQuery(Connection, String, Object, User.AccountType, String[])}.
     */
    protected static JSONObject executeGetUserByIdQuery(Connection connection, long userId, User.AccountType accountType, String[] returnColumns) throws SQLException {
        return executeGetUserQuery(connection, "id", userId, accountType, returnColumns);
    }

    /**
     * See {@link #executeGetUserQuery(Connection, String, Object, User.AccountType, String[])}.
     */
    protected static JSONObject executeGetUserByNameQuery(Connection connection, String userName, User.AccountType accountType, String[] returnColumns) throws SQLException {
        return executeGetUserQuery(connection, "name", userName, accountType, returnColumns);
    }

    /**
     * See {@link #executeGetUserQuery(Connection, String, Object, User.AccountType, String[])}.
     */
    protected static JSONObject executeGetUserByEmailAddressQuery(Connection connection, String emailAddress, User.AccountType accountType, String[] returnColumns) throws SQLException {
        return executeGetUserQuery(connection, "email_address", emailAddress, accountType, returnColumns);
    }

    /**
     * Execute the get user query.
     * @param returnColumns The names of the columns to return; null for all columns
     * @return A finalized user JSON object or null if the user does not exist
     * @throws SQLException If the SQL query fails
     */
    protected static JSONObject executeGetUserQuery(Connection connection, String columnName, Object columnValue, User.AccountType userAccountType, String[] returnColumns) throws SQLException {
        Connection usedConn = connection;
        ResultSet reslSet = null;

        if (connection == null) {
            usedConn = SQLManager.getConnection(true);
        }

        StringBuilder selcClauseColmsStrnBldr = new StringBuilder();
        if (returnColumns == null) {
            selcClauseColmsStrnBldr.append("*");
        } else {
            if (returnColumns.length == 0) {
                return null;
            }
            for (String colmName : returnColumns) {
                selcClauseColmsStrnBldr.append(colmName);
                selcClauseColmsStrnBldr.append(",");
            }
            selcClauseColmsStrnBldr.deleteCharAt(selcClauseColmsStrnBldr.length() - 1);
        }

        String tableName = null;
        if (userAccountType == User.AccountType.RECRUITER) {
            tableName = DbConstants.SQL.Users.TBL_USER_RECRUITER;
        } else if (userAccountType == User.AccountType.EMPLOYEE) {
            tableName = DbConstants.SQL.Users.TBL_USER_EMPLOYEE;
        } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
            tableName = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM;
        }
        try (PreparedStatement prepStmt = usedConn.prepareStatement("SELECT row_to_json(sq) FROM ( SELECT " +
                selcClauseColmsStrnBldr + " FROM " + tableName + " WHERE " + columnName + " = ? ) AS sq")) {
            if (columnValue instanceof Long) {
                prepStmt.setLong(1, (Long) columnValue);
            } else if (columnValue instanceof String) {
                prepStmt.setString(1, (String) columnValue);
            }
            reslSet = prepStmt.executeQuery(); // TODO: Limit ResultSet to one result
            if (reslSet.next()) {
                JSONObject rowToJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                rowToJsonObje = finalizeUserJsonObject(rowToJsonObje);
                SQLManager.closeQuietly(prepStmt);
                return rowToJsonObje;
            } else {
                SQLManager.closeQuietly(prepStmt);
                return null;
            }
        } finally {
            SQLManager.closeQuietly(reslSet);
            if (connection == null) {
                SQLManager.closeQuietly(usedConn);
            }
        }
    }

    /**
     * See {@link #executeGetAllUsersQuery(Connection, String[])}.
     */
    protected static JSONObject executeGetAllUsersQuery(Connection connection) throws SQLException {
        return executeGetAllUsersQuery(connection, null);
    }

    /**
     * Execute the get all user query.
     * @param returnColumns The names of the columns to return; null for the default set of columns
     * @return A JSON object where each key value pair is a user type and a user JSON array
     * @throws SQLException If the SQL query fails
     */
    protected static JSONObject executeGetAllUsersQuery(Connection connection, String[] returnColumns) throws SQLException {
        StringBuilder selcClauseColmsStrnBldr = new StringBuilder();
        if (returnColumns == null) {
            selcClauseColmsStrnBldr.append("id,name,email_address,phone_number,first_name,last_name");
        } else {
            if (returnColumns.length == 0) {
                return null;
            }
            for (String colmName : returnColumns) {
                selcClauseColmsStrnBldr.append(colmName);
                selcClauseColmsStrnBldr.append(",");
            }
            selcClauseColmsStrnBldr.deleteCharAt(selcClauseColmsStrnBldr.length() - 1);
        }

        JSONArray userRecruitersJsonArray = new JSONArray();
        JSONArray userEmployeesJsonArray = new JSONArray();
        JSONArray userSearchFirmsJsonArray = new JSONArray();
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try {
            prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM (SELECT " + selcClauseColmsStrnBldr +
                    " FROM " + DbConstants.SQL.Users.TBL_USER_RECRUITER + " WHERE deleted_at IS NULL) AS sq");
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                JSONObject rowToJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                rowToJsonObje = finalizeUserJsonObject(rowToJsonObje);
                rowToJsonObje.put("accountType", "recruiter");
                userRecruitersJsonArray.put(rowToJsonObje);
            }
            prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM (SELECT " + selcClauseColmsStrnBldr +
                    " FROM " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE + " WHERE deleted_at IS NULL) AS sq");
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                JSONObject rowToJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                rowToJsonObje = finalizeUserJsonObject(rowToJsonObje);
                rowToJsonObje.put("accountType", "employee");
                userEmployeesJsonArray.put(rowToJsonObje);
            }
            prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM (SELECT " + selcClauseColmsStrnBldr +
                    " FROM " + DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM + " WHERE deleted_at IS NULL) AS sq");
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                JSONObject rowToJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                rowToJsonObje = finalizeUserJsonObject(rowToJsonObje);
                rowToJsonObje.put("accountType", "searchFirm");
                userSearchFirmsJsonArray.put(rowToJsonObje);
            }

            JSONArray companiesArray = CompaniesEndpoint.executeGetAllCompaniesQuery(connection);
            for (int i = 0; i < companiesArray.length(); i++) {
                JSONObject compJsonObje = companiesArray.getJSONObject(i);
                JSONObject compOwnerUserJsonObje = compJsonObje.getJSONObject("ownerUser");
                JSONObject foundUserJsonObje = null;
                DevLogger.log("", compJsonObje.toString(4));
                if (compOwnerUserJsonObje.getString("accountType").equals("employee")) {
                    for (int j = 0; j < userEmployeesJsonArray.length(); j++) {
                        JSONObject userEmployeeJsonObje = userEmployeesJsonArray.getJSONObject(j);
                        if (userEmployeeJsonObje.getLong("id") == compOwnerUserJsonObje.getLong("id")) {
                            foundUserJsonObje = userEmployeeJsonObje;
                            break;
                        }
                    }
                } else if (compOwnerUserJsonObje.getString("accountType").equals("searchFirm")) {
                    for (int j = 0; j < userSearchFirmsJsonArray.length(); j++) {
                        JSONObject userSearchFirmJsonObje = userSearchFirmsJsonArray.getJSONObject(j);
                        if (userSearchFirmJsonObje.getLong("id") == compOwnerUserJsonObje.getLong("id")) {
                            foundUserJsonObje = userSearchFirmJsonObje;
                            break;
                        }
                    }
                }
                if (foundUserJsonObje != null) {
                    compJsonObje.remove("ownerUser");
                    foundUserJsonObje.put("company", compJsonObje);
                }
            }
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("recruiters", userRecruitersJsonArray);
        rootJsonObje.put("employees", userEmployeesJsonArray);
        rootJsonObje.put("searchFirms", userSearchFirmsJsonArray);
        return rootJsonObje;
    }

    /**
     * Execute the get user log data query.
     * @return A JSON object with the user log data or null if the user was not found.
     */
    public static JSONObject executeGetUserLogQuery(Connection connection, long userId, User.AccountType userAccountType) throws SQLException {
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        JSONObject rootJsonObje = new JSONObject();
        try {
            String userLogTable = null;
            if (userAccountType == User.AccountType.RECRUITER) {
                userLogTable = DbConstants.SQL.Users.TBL_USER_RECRUITER_LOG;
            } else if (userAccountType == User.AccountType.EMPLOYEE) {
                userLogTable = DbConstants.SQL.Users.TBL_USER_EMPLOYEE_LOG;
            } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                userLogTable = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM_LOG;
            }
            prepStmt = connection.prepareStatement("SELECT logged_out_at,expo_push_notifications_token FROM " + userLogTable + " WHERE user_id = ?");
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();
            if (reslSet.next()) {
                Date logdOutAt = reslSet.getTimestamp("logged_out_at", DateUtils.getUTCCalendar());
                String expoPushNotificationsToken = reslSet.getString("expo_push_notifications_token");
                rootJsonObje.put("loggedOutAt", logdOutAt == null ? JSONObject.NULL : DateUtils.toIso8601(logdOutAt));
                rootJsonObje.put("expoPushNotificationsToken", expoPushNotificationsToken == null ? JSONObject.NULL : expoPushNotificationsToken);
            }
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        return rootJsonObje;
    }

    /**
     * Execute the insert user query.
     * @param user User to insert
     * @return A CommonResponseBody; if the user name already exists, an ALREADY_EXISTS error will be returned in it.
     */
    private static CommonResponseBody executeInsertUserQuery(User.AccountType userAccountType, User user) {
        String name = user.getName();
        String passw = user.getPassword();
        int contCode = user.getCountryCode();
        String firstName = user.getFirstName();
        String lastName = user.getLastName();
        String phoneNumb = user.getPhoneNumber();
        String emailAddr = user.getEmailAddress();

        ArrayList<UserValidator.Error.TYPE.GROUP> vldtGrps = new ArrayList<>(3);
        if (name != null && !name.equals("")) {
            vldtGrps.add(UserValidator.Error.TYPE.GROUP.NAME);
        }
        // We should not validate the password for Facebook or other log in types as the password may be very long.
        if (passw != null && !passw.equals("")) {
            vldtGrps.add(UserValidator.Error.TYPE.GROUP.PASSWORD);
        }
        if (firstName != null && !firstName.equals("")) {
            vldtGrps.add(UserValidator.Error.TYPE.GROUP.FIRST_NAME);
        }
        if (lastName != null && !lastName.equals("")) {
            vldtGrps.add(UserValidator.Error.TYPE.GROUP.LAST_NAME);
        }
        if (phoneNumb != null && !phoneNumb.equals("")) {
            phoneNumb = phoneNumb.replaceAll("[^\\d]", "");
            user.setPhoneNumber(phoneNumb);
            vldtGrps.add(UserValidator.Error.TYPE.GROUP.COUNTRY_CODE);
            vldtGrps.add(UserValidator.Error.TYPE.GROUP.PHONE_NUMBER);
        }
        if (emailAddr != null && !emailAddr.equals("")) {
            vldtGrps.add(UserValidator.Error.TYPE.GROUP.EMAIL_ADDRESS);
        }

        CommonResponseBody commRespBody = EndpointsUtils.ResourceValidationUtils.ensureNecessaryConfigurationsAreInitialized();
        if (commRespBody.getEndpointsRequestError() instanceof ServerFatalEndpointsRequestError) {
            return commRespBody;
        }

        List<UserValidator.Error> vldtErrorList = UserValidator.validate(user, vldtGrps.toArray(new UserValidator.Error.TYPE.GROUP[0]));
        if (vldtErrorList.size() > 0) {
            return new CommonResponseBody(new ClientGeneralEndpointsRequestError(INVALID_RESOURCE,
                    EndpointsUtils.ResourceValidationUtils.createResourceValidationErrorsResponseMessage(
                            ENDPOINT_TYPE.USERS, vldtErrorList)));
        }

        String userTable = null;
        if (userAccountType == User.AccountType.RECRUITER) {
            userTable = DbConstants.SQL.Users.TBL_USER_RECRUITER;
        } else if (userAccountType == User.AccountType.EMPLOYEE) {
            userTable = DbConstants.SQL.Users.TBL_USER_EMPLOYEE;
        } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
            userTable = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM;
        }

        PreparedStatement prepStmt = null;
        Statement stmt = null;
        ResultSet reslSet = null;
        long userId;
        try (Connection conn = SQLManager.getConnection(false)) {
            if (name != null && !name.equals("")) {
                prepStmt = conn.prepareStatement("SELECT name FROM " + userTable + " WHERE name = ?");
                prepStmt.setString(1, name);
                reslSet = prepStmt.executeQuery();
                if (reslSet.next()) {
                    conn.commit();
                    return new CommonResponseBody(
                            new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.ALREADY_EXISTS,
                                    "An account with username \"{}\" already exists.", name));
                }
            }
            if (phoneNumb != null && !phoneNumb.equals("")) {
                prepStmt = conn.prepareStatement("SELECT phone_number FROM " + userTable +
                        " WHERE country_code = ? AND phone_number  = ?");
                prepStmt.setInt(1, contCode);
                prepStmt.setString(2, phoneNumb);
                reslSet = prepStmt.executeQuery();
                if (reslSet.next()) {
                    conn.commit();
                    return new CommonResponseBody(new ClientGeneralEndpointsRequestError(
                            ClientGeneralEndpointsRequestError.TYPE.ALREADY_EXISTS,
                            "An account with phone number {}{} already exists.", contCode, phoneNumb));
                }
            }
            if (emailAddr != null && !emailAddr.equals("")) {
                prepStmt = conn.prepareStatement("SELECT email_address FROM " + userTable +
                        " WHERE email_address = ?");
                prepStmt.setString(1, emailAddr);
                reslSet = prepStmt.executeQuery();
                if (reslSet.next()) {
                    conn.commit();
                    return new CommonResponseBody(new ClientGeneralEndpointsRequestError(
                            ClientGeneralEndpointsRequestError.TYPE.ALREADY_EXISTS,
                            "An account with email address {} already exists.", emailAddr));
                }
            }

            StringBuilder strnBuld = new StringBuilder(150);

            strnBuld.append("INSERT INTO ");
            strnBuld.append(userTable);
            strnBuld.append(" (name,");

            if (passw != null && !passw.equals("")) {
                strnBuld.append(" passw_hash,");
            }
            if (firstName != null && !firstName.equals("")) {
                strnBuld.append(" first_name,");
            }
            if (lastName != null && !lastName.equals("")) {
                strnBuld.append(" last_name,");
            }
            if (phoneNumb != null && !phoneNumb.equals("")) {
                strnBuld.append(" country_code,");
                strnBuld.append(" phone_number,");
            }
            if (emailAddr != null && !emailAddr.equals("")) {
                strnBuld.append(" email_address,");
            }
            if (user.getBirthDate() != null) {
                strnBuld.append(" birth_date,");
            }
            strnBuld.append(" created_at) VALUES ('");

            strnBuld.append(name);
            strnBuld.append("',");
            if (passw != null && !passw.equals("")) {
                strnBuld.append(" generate_password_hash('");
                strnBuld.append(passw);
                strnBuld.append("'),");
            }
            if (firstName != null && !firstName.equals("")) {
                strnBuld.append("'");
                strnBuld.append(firstName);
                strnBuld.append("',");
            }
            if (lastName != null && !lastName.equals("")) {
                strnBuld.append("'");
                strnBuld.append(lastName);
                strnBuld.append("',");
            }
            if (phoneNumb != null && !phoneNumb.equals("")) {
                strnBuld.append("'");
                strnBuld.append(contCode);
                strnBuld.append("','");
                strnBuld.append(phoneNumb);
                strnBuld.append("',");
            }
            if (emailAddr != null && !emailAddr.equals("")) {
                strnBuld.append("'");
                strnBuld.append(emailAddr);
                strnBuld.append("',");
            }
            if (user.getBirthDate() != null) {
                strnBuld.append("'");
                strnBuld.append(DateUtils.toIso8601NoMillis(user.getBirthDate()));
                strnBuld.append("',");
            }
            strnBuld.append("'");
            strnBuld.append(DateUtils.toIso8601NoMillis(new Date()));
            strnBuld.append("')");

            stmt = conn.createStatement();
            stmt.executeUpdate(strnBuld.toString(), Statement.RETURN_GENERATED_KEYS);

            reslSet = stmt.getGeneratedKeys();
            reslSet.next();
            userId = reslSet.getLong("id");

            conn.commit();
        } catch (SQLException e) {
            return new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                    "Failed to execute query in executeInsertUserQuery(): {}", e.toString()));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt, stmt);
        }
        return new CommonResponseBody(new CommonResponseBody.Subresult(userId));
    }

    /**
     * Change a user phone number.
     * @param userId The ID of the user
     */
    @PUT @Path("/{userId}/phone_number/{userNewCountryCode}/{userNewPhoneNumber}")
    @Produces("application/json")
    public Response changeUserPhoneNumberRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                                 @PathParam("userId") long userId,
                                                 @PathParam("userNewCountryCode") int userNewCountryCode,
                                                 @PathParam("userNewPhoneNumber") String userNewPhoneNumber) {
        LOGGER.trace("Endpoint: changeUserPhoneNumberRequest");
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, User.AccountType.RECRUITER)) { // to do
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        } else if (userNewCountryCode == 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Change user phone number request: Parameter \"userNewCountryCode\" not set.")));
        } else if (userNewPhoneNumber == null || userNewPhoneNumber.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Change user phone number request: Parameter \"userNewPhoneNumber\" null or" +
                                            " empty.")));
        }

        CommonResponseBody commRespBody =
                EndpointsUtils.ResourceValidationUtils.ensureNecessaryConfigurationsAreInitialized();
        if (commRespBody.getEndpointsRequestError() instanceof ServerFatalEndpointsRequestError) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody((
                            ServerFatalEndpointsRequestError) commRespBody.getEndpointsRequestError()));
        }

        List<UserValidator.Error> valdErrors = UserValidator.validateCountryCode(userNewCountryCode);
        valdErrors.addAll(UserValidator.validatePhoneNumber(userNewPhoneNumber));
        if (valdErrors.size() > 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    EndpointsUtils.ResourceValidationUtils
                                            .createResourceValidationErrorsResponseMessage(ENDPOINT_TYPE.USERS,
                                                    valdErrors))));
        }

        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;

        try (Connection conn = SQLManager.getConnection(false)) {
            prepStmt = conn.prepareStatement("SELECT id FROM " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE + " WHERE id = ?");
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();

            if (!reslSet.next()) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                        "Change user phone number: User {} does not exist.", userId)));
            }

            prepStmt = conn.prepareStatement("SELECT id FROM " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE +
                    " WHERE country_code = ? AND phone_number = ?");
            prepStmt.setInt(1, userNewCountryCode);
            prepStmt.setString(2, userNewPhoneNumber);
            reslSet = prepStmt.executeQuery();

            if (reslSet.next()) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.ALREADY_EXISTS,
                                "An account with phone number {}{} already exists.", userNewCountryCode,
                                userNewPhoneNumber)));
            }

            prepStmt = conn.prepareStatement("UPDATE " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE + " SET country_code = ?," +
                    " phone_number = ? WHERE id = ?");
            prepStmt.setInt(1, userNewCountryCode);
            prepStmt.setString(2, userNewPhoneNumber);
            prepStmt.setLong(3, userId);
            prepStmt.executeUpdate();

            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query or update in changeUserPhoneNumberRequest(): {}",
                                    e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("status", "OK");
        rootJsonObje.put("message", "User " + userId + " phone number changed.");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    /**
     * Change a user email address.
     * @param userId The ID of the user
     */
    @PUT @Path("/{userId}/email_address/{userNewEmailAddress}")
    @Produces("application/json")
    public Response changeUserEmailAddressRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                                  @PathParam("userId") long userId,
                                                  @PathParam("userNewEmailAddress") String userNewEmailAddress) {
        LOGGER.trace("Endpoint: changeUserEmailAddressRequest");
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, User.AccountType.RECRUITER)) { // to do
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        } else if (userNewEmailAddress == null || userNewEmailAddress.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Change user email address request: Parameter \"userNewEmailAddress\" null or" +
                                            " empty.")));
        }

        CommonResponseBody commRespBody =
                EndpointsUtils.ResourceValidationUtils.ensureNecessaryConfigurationsAreInitialized();
        if (commRespBody.getEndpointsRequestError() instanceof ServerFatalEndpointsRequestError) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody((
                            ServerFatalEndpointsRequestError) commRespBody.getEndpointsRequestError()));
        }

        List<UserValidator.Error> valdErrors = UserValidator.validateEmailAddress(userNewEmailAddress);
        if (valdErrors.size() > 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    EndpointsUtils.ResourceValidationUtils
                                            .createResourceValidationErrorsResponseMessage(ENDPOINT_TYPE.USERS,
                                                    valdErrors))));
        }

        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;

        try (Connection conn = SQLManager.getConnection(false)) {
            prepStmt = conn.prepareStatement("SELECT id FROM " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE +
                    " WHERE id = ?");
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();

            if (!reslSet.next()) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                        "Change user email address:User {} does not exist.", userId)));
            }

            prepStmt = conn.prepareStatement("SELECT id FROM " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE +
                    " WHERE email_address = ?");
            prepStmt.setString(1, userNewEmailAddress);
            reslSet = prepStmt.executeQuery();

            if (reslSet.next()) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.ALREADY_EXISTS,
                                "An account with email address {} already exists.", userNewEmailAddress)));
            }

            prepStmt = conn.prepareStatement("UPDATE " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE +
                    " SET email_address = ? WHERE id = ?");
            prepStmt.setString(1, userNewEmailAddress);
            prepStmt.setLong(2, userId);
            prepStmt.executeUpdate();

            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query or update in changeUserEmailAddressRequest(): {}",
                                    e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("status", "OK");
        rootJsonObje.put("message", "User " + userId + " email address changed.");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    // TODO: The "Remove" requests for user properties use a "-" instead of "_" for entity in the path because if, e.g.,
    //       a user password is "phone_number" and the removeUser request is made, the removeUserPhoneNumber request
    //       will be made instead. This is a temporary solution.

    /**
     * Remove a user phone number.
     * @param userId The ID of the user
     */
    @DELETE @Path("/{userId}/phone-number")
    @Produces("application/json")
    public Response removeUserPhoneNumberRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                                 @PathParam("userId") long userId) {
        LOGGER.trace("Endpoint: removeUserPhoneNumberRequest");
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, User.AccountType.RECRUITER)) { // to do
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        }

        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;

        try (Connection conn = SQLManager.getConnection(false)) {
            prepStmt = conn.prepareStatement("SELECT * FROM " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE + " WHERE id = ?");
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();

            if (!reslSet.next()) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                        "Remove user phone number: User {} does not exist.", userId)));
            }

            if (reslSet.getString("phone_number") == null) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(ILLEGAL_ACTION,
                                        "Remove user phone number: A phone number for user {} does not exist.",
                                        userId)));
            }

            if (reslSet.getString("email_address") == null) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.NOT_ALLOWED,
                                "The phone number cannot be removed because at least one form of contact is" +
                                        " required per account.")));
            }

            prepStmt = conn.prepareStatement("UPDATE " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE +
                    " SET country_code = NULL, phone_number = NULL WHERE id = ?");
            prepStmt.setLong(1, userId);
            prepStmt.executeUpdate();

            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query or update in removeUserPhoneNumberRequest(): {}",
                                    e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        return EndpointsResponseProcessor.createResponseWithEmptyBodyAndStatusOk();
    }

    /**
     * Remove a user email address.
     * @param userId The ID of the user
     */
    @DELETE @Path("/{userId}/email-address")
    @Produces("application/json")
    public Response removeUserEmailAddressRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                                  @PathParam("userId") long userId) {
        LOGGER.trace("Endpoint: removeUserEmailAddressRequest");
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, User.AccountType.RECRUITER)) { // to do
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        }

        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;

        try (Connection conn = SQLManager.getConnection(false)) {
            prepStmt = conn.prepareStatement("SELECT * FROM " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE + " WHERE id = ?");
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();

            if (!reslSet.next()) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                        "Remove user email address: User {} does not exist.", userId)));
            }

            if (reslSet.getString("email_address") == null) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(ILLEGAL_ACTION,
                                        "Remove user email address: An email address for user {} does not" +
                                                " exist.", userId)));
            }

            if (reslSet.getString("phone_number") == null) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.NOT_ALLOWED,
                                "The email address cannot be removed because at least one form of contact is" +
                                        " required per account.")));
            }

            prepStmt = conn.prepareStatement("UPDATE " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE +
                    " SET email_address = NULL WHERE id = ?");
            prepStmt.setLong(1, userId);
            prepStmt.executeUpdate();

            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query or update in removeUserEmailAddressRequest(): {}",
                                    e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        return EndpointsResponseProcessor.createResponseWithEmptyBodyAndStatusOk();
    }

    /**
     * Remove a user.
     * @param userId the ID of the user to remove
     * @param userPassword The password of the user being removed
     */
    @DELETE @Path("/{userId}/{userAccountType: (recruiter|employee|search_firm)}")
    @Produces("application/json")
    public Response removeUserRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                      @PathParam("userId") long userId,
                                      @PathParam("userAccountType") String userAccountTypeStrn,
                                      @QueryParam("userName") String userName,
                                      @QueryParam("userPassword") String userPassword) {
        LOGGER.trace("Endpoint: removeUserRequest");
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        } else if (userName == null || userName.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Remove user request: Parameter \"userName\" null or empty.")));
        } else if (userPassword == null || userPassword.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Remove user request: Parameter \"userPassword\" null or empty.")));
        }

        PreparedStatement prepStmt = null;

        try (Connection conn = SQLManager.getConnection(false)) {
            JSONObject userJsonObje = executeLogInAndGetUserQueryByUserName(userName, userPassword, userAccountType, conn);
            if (userJsonObje == null || userJsonObje.getLong("id") != userId) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.INVALID_CREDENTIALS,
                                "The username or password you entered is incorrect.")));
            }

            String table = null;
            if (userAccountType == User.AccountType.RECRUITER) {
                table = DbConstants.SQL.Users.TBL_USER_RECRUITER;
            } else if (userAccountType == User.AccountType.EMPLOYEE) {
                table = DbConstants.SQL.Users.TBL_USER_EMPLOYEE;
            } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                table = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM;
            }
            prepStmt = conn.prepareStatement("UPDATE " + table + " SET deleted_at = ? WHERE id = ?");
            prepStmt.setTimestamp(1, new Timestamp(System.currentTimeMillis()), DateUtils.getUTCCalendar());
            prepStmt.setLong(2, userId);
            prepStmt.executeUpdate();

            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in removeUserRequest(): {}", e.toString())));
        } finally {
            SQLManager.closeQuietly(prepStmt);
        }
        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("status", "OK");
        rootJsonObje.put("message", "User with ID " + userId + " deleted.");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    /**
     * Update a user.
     * @param userId The ID of the updated user or -1 if the user was updated via a verification process, such as a
     *               password reset process.
     * @param updatedUser The updated user
     * @param userPassword The password of the user; used for additional security
     */
    @PUT @Path("/{userId}/{userAccountType: (recruiter|employee|search_firm)}")
    @Produces("application/json")
    public Response updateUserRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                      @PathParam("userId") long userId,
                                      @PathParam("userAccountType") String userAccountTypeStrn,
                                      User updatedUser,
                                      @QueryParam("userPassword") String userPassword,
                                      @QueryParam("verificationCode") String verificationCode,
                                      @QueryParam("verificationUserEmailAddress") String verificationUserEmailAddress) {
        LOGGER.trace("Endpoint: updateUserRequest", SerializeUtils.serialize(updatedUser));
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (userId == 0) {
            if (!EndpointRequestAuthenticationUtils.isEndpointGeneralSecretKeyValid(reqs, hh)) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(UNAUTHORIZED, "Authentication key invalid.")));
            } else if (verificationCode == null || verificationCode.equals("")) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                        "Update user: Parameter \"userId\" equals 0 and parameter \"verificationCode\" null or empty.")));
            } else if (!verificationCode.matches("[A-Z0-9]{6,8}$")) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                        "Update user: Parameter \"verificationCode\" invalid: \"{}\".", verificationCode)));
            }

            CommonResponseBody commRespBody;
            if (verificationUserEmailAddress != null && !verificationUserEmailAddress.equals("")) {
                try (Connection conn = SQLManager.getConnection(true)) {
                    commRespBody = VerificationEndpoint.executeEmailAddressVerificationCodeOrTokenQuery(conn, verificationUserEmailAddress, verificationCode, false);
                } catch (SQLException e) {
                    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                            EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                                    new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                            "Failed to execute query in updateUserRequest(): {}", e.toString())));
                }
            } else {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(ClientFatalEndpointsRequestError.TYPE.INVALID_RESOURCE,
                                        "Update user: An email address was not provided when updating a user using a verification code.")));
            }
            if (commRespBody.getEndpointsRequestError() instanceof ClientGeneralEndpointsRequestError) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(commRespBody);
            } else if (commRespBody.getEndpointsRequestError() instanceof ServerFatalEndpointsRequestError) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                                (ServerFatalEndpointsRequestError) commRespBody.getEndpointsRequestError()));
            }
            CommonResponseBody.Subresult commRespBodySubr = commRespBody.getSubresult();
            if (commRespBodySubr == null || !verificationCode.equals(commRespBodySubr.getData())) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                        "Update user: The provided verification is invalid: \"{}\".", verificationCode)));
            }
        } else {
            if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
            }
        }

        //boolean doesUserPassExist = userPassword != null && !userPassword.equals("");
        //if (!doesUserPassExist) {
        //    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
        //            new CommonResponseBody(new ClientGeneralEndpointsRequestError(
        //                    ClientGeneralEndpointsRequestError.TYPE.INVALID_CREDENTIALS,
        //                    "The password is incorrect.")));
        //}

        PreparedStatement prepStmt = null;
        try (Connection conn = SQLManager.getConnection(false)) {
            if (updatedUser.getName() != null) {

            }
            if (updatedUser.getPassword() != null) {
                List<UserValidator.Error> valdErrors = UserValidator.validatePassword(updatedUser.getPassword());
                if (valdErrors.size() > 0) {
                    conn.commit();
                    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            reqs, hh, new ClientFatalEndpointsRequestError(INVALID_PARAMETER, EndpointsUtils.ResourceValidationUtils.createResourceValidationErrorsResponseMessage(ENDPOINT_TYPE.USERS, valdErrors))));
                }

                String table = null;
                if (userAccountType == User.AccountType.RECRUITER) {
                    table = DbConstants.SQL.Users.TBL_USER_RECRUITER;
                } else if (userAccountType == User.AccountType.EMPLOYEE) {
                    table = DbConstants.SQL.Users.TBL_USER_EMPLOYEE;
                } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                    table = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM;
                }
                String whereClause;
                if (verificationCode != null && !verificationCode.equals("")) {
                    whereClause = "email_address = ?";
                } else {
                    whereClause = "id = ?";
                }
                prepStmt = conn.prepareStatement("UPDATE " + table + " SET passw_hash = generate_password_hash(?) WHERE " + whereClause);
                prepStmt.setString(1, updatedUser.getPassword());
                if (verificationCode != null && !verificationCode.equals("")) {
                    prepStmt.setString(2, verificationUserEmailAddress);
                } else {
                    prepStmt.setLong(2, userId);
                }
                prepStmt.executeUpdate();
            }
            if (updatedUser.getPhoneNumber() != null) {
                //if (executeLogInAndGetUserQueryByUserId(userId, userPassword, null) == null) {
                //    conn.commit();
                //    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                //            new CommonResponseBody(new ClientGeneralEndpointsRequestError(
                //                    ClientGeneralEndpointsRequestError.TYPE.INVALID_CREDENTIALS,
                //                    "The password is incorrect.")));
                //}

                List<UserValidator.Error> valdErrors = UserValidator.validatePhoneNumber(updatedUser.getPhoneNumber());
                if (valdErrors.size() > 0) {
                    conn.commit();
                    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            reqs, hh, new ClientFatalEndpointsRequestError(INVALID_PARAMETER, EndpointsUtils.ResourceValidationUtils.createResourceValidationErrorsResponseMessage(ENDPOINT_TYPE.USERS, valdErrors))));
                }

                String table = null;
                if (userAccountType == User.AccountType.RECRUITER) {
                    table = DbConstants.SQL.Users.TBL_USER_RECRUITER;
                } else if (userAccountType == User.AccountType.EMPLOYEE) {
                    table = DbConstants.SQL.Users.TBL_USER_EMPLOYEE;
                } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                    table = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM;
                }
                prepStmt = conn.prepareStatement("UPDATE " + table + " SET country_code = ?, phone_number = ? WHERE id = ?");
                prepStmt.setInt(1, 1);
                prepStmt.setString(2, updatedUser.getPhoneNumber());
                prepStmt.setLong(3, userId);
                prepStmt.executeUpdate();
            }
            if (updatedUser.getEmailAddress() != null) {
                List<UserValidator.Error> valdErrors = UserValidator.validateEmailAddress(updatedUser.getEmailAddress());
                if (valdErrors.size() > 0) {
                    conn.commit();
                    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            reqs, hh, new ClientFatalEndpointsRequestError(INVALID_PARAMETER, EndpointsUtils.ResourceValidationUtils.createResourceValidationErrorsResponseMessage(ENDPOINT_TYPE.USERS, valdErrors))));
                }

                String table = null;
                if (userAccountType == User.AccountType.RECRUITER) {
                    table = DbConstants.SQL.Users.TBL_USER_RECRUITER;
                } else if (userAccountType == User.AccountType.EMPLOYEE) {
                    table = DbConstants.SQL.Users.TBL_USER_EMPLOYEE;
                } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                    table = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM;
                }
                prepStmt = conn.prepareStatement("UPDATE " + table + " SET email_address = ? WHERE id = ?");
                prepStmt.setString(1, updatedUser.getEmailAddress());
                prepStmt.setLong(2, userId);
                prepStmt.executeUpdate();
            }
            if (updatedUser.getFirstName() != null) {
            }
            //if (updatedUser.isVerified()) {
            //    executeIsUserVerifiedUpdate(conn, userId, updatedUser.isVerified());
            //}

            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in updateUserRequest(): {}", e.toString())));
        } finally {
            SQLManager.closeQuietly(prepStmt);
        }
        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("status", "OK");
        rootJsonObje.put("message", "User " + userId + " updated.");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    /**
     * Reset a user password via phone number verification code.
     * @param countryCode The country code of the user
     * @param phoneNumber The phone number of the user
     * @param verificationCode The verification code used to verify a user
     * @param updatedUser The updated user
     */
    @POST @Path("/{countryCode}/{phoneNumber}/password_reset")
    @Produces("application/json")
    public Response resetUserPasswordViaPhoneNumberVerificationCodeRequest(@Context HttpServletRequest reqs,
                                                                           @Context HttpHeaders hh,
                                                                           @PathParam("countryCode") int countryCode,
                                                                           @PathParam("phoneNumber") String phoneNumber,
                                                                           @QueryParam("verificationCode") String verificationCode,
                                                                           User updatedUser) {
        LOGGER.trace("Endpoint: resetUserPasswordViaPhoneNumberVerificationCodeRequest");
        if (!EndpointRequestAuthenticationUtils.isClientSessionTokenValid(reqs, hh)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "Session token invalid.")));
        } else if (countryCode == 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Reset user password request: Parameter \"countryCode\" not set.")));
        } else if (phoneNumber == null || phoneNumber.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Reset user password request: Parameter \"phoneNumber\" null or empty.")));
        } else if (verificationCode == null || verificationCode.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Reset user password request: Parameter \"verificationCode\" null or empty.")));
        } else if (!verificationCode.matches("[A-Z0-9]{6,8}$")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Reset user password request: Parameter \"verification_code\" invalid: \"{}\".",
                                    verificationCode)));
        }
        return resetUserPasswordRequestHelper(reqs, hh, countryCode, phoneNumber, null, verificationCode, updatedUser);
    }

    /**
     * Reset a user password via email address verification code.
     * @param emailAddress The email address of the user
     * @param verificationCode The verification code used to verify a user
     * @param updatedUser The updated user
     */
    @POST @Path("/{emailAddress}/password_reset")
    @Produces("application/json")
    public Response resetUserPasswordViaEmailAddressVerificationCodeRequest(@Context HttpServletRequest reqs,
                                                                            @Context HttpHeaders hh,
                                                                            @PathParam("emailAddress") String emailAddress,
                                                                            @QueryParam("verificationCode") String verificationCode,
                                                                            User updatedUser) {
        LOGGER.trace("Endpoint: resetUserPasswordViaEmailAddressVerificationCodeRequest");
        if (!EndpointRequestAuthenticationUtils.isClientSessionTokenValid(reqs, hh)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "Session token invalid.")));
        } else if (emailAddress == null || emailAddress.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Reset user password request: Parameter \"emailAddress\" null or empty.")));
        } else if (verificationCode == null || verificationCode.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Reset user password request: Parameter \"verificationCode\" null or empty.")));
        } else if (!verificationCode.matches("[A-Z0-9]{6,8}$")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Reset user password request: Parameter \"verificationCode\" invalid: \"{}\".", verificationCode)));
        }
        return resetUserPasswordRequestHelper(reqs, hh, 0, null, emailAddress, verificationCode,
                updatedUser);
    }

    /**
     * Reset a user password request helper.
     * @param countryCode The country code of the user
     * @param phoneNumber The phone number of the user
     * @param emailAddress The email address of the user
     * @param verificationCode The verification code used to verify a user
     * @param updatedUser The updated user
     */
    public Response resetUserPasswordRequestHelper(HttpServletRequest reqs, HttpHeaders hh, int countryCode,  String phoneNumber,
                                                   String emailAddress, String verificationCode, User updatedUser) {
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        JSONObject usersJsonObje;
        try (Connection conn = SQLManager.getConnection(false)) {
            String whereClause;
            if (countryCode != 0 && phoneNumber != null) {
                whereClause = "country_code = ? AND phone_number = ?";
            } else {
                whereClause = "email_address = ?";
            }
            prepStmt = conn.prepareStatement("SELECT row_to_json(sq) FROM (SELECT id FROM " +
                    DbConstants.SQL.Users.TBL_USER_EMPLOYEE + " WHERE " + whereClause + ") sq;");
            if (countryCode != 0 && phoneNumber != null) {
                prepStmt.setInt(1, countryCode);
                prepStmt.setString(2, phoneNumber);
            } else {
                prepStmt.setString(1, emailAddress);
            }
            reslSet = prepStmt.executeQuery();
            if (reslSet.next()) {
                usersJsonObje = new JSONObject(reslSet.getString("row_to_json"));
            } else {
                String contText;
                Object[] contTextArgs;
                if (countryCode != 0 && phoneNumber != null) {
                    contText = "phone number " + countryCode + phoneNumber;
                    contTextArgs = new Object[] { countryCode, phoneNumber };
                } else {
                    contText = "email address " + emailAddress;
                    contTextArgs = new Object[] { emailAddress };
                }
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                        "Reset user password: User with " + contText + " does not exist.",
                                        contTextArgs)));
            }

            CommonResponseBody commRespBody = null;
            if (countryCode != 0 && phoneNumber != null) {
                commRespBody = VerificationEndpoint.executePhoneNumberVerificationCodeQuery(
                        countryCode, phoneNumber);
            } else if (emailAddress != null) {
                commRespBody = VerificationEndpoint.executeEmailAddressVerificationCodeOrTokenQuery(conn,
                        emailAddress, null,false);
            }
            if (commRespBody.getEndpointsRequestError() instanceof ServerFatalEndpointsRequestError) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody((
                                ServerFatalEndpointsRequestError) commRespBody.getEndpointsRequestError()));
            } else if (commRespBody.getEndpointsRequestError() != null) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(commRespBody);
            }
            CommonResponseBody.Subresult commRespBodySubresl = commRespBody.getSubresult();
            if (commRespBodySubresl == null || !verificationCode.equals(commRespBodySubresl.getData())) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                        "Reset user password: The provided verification code is incorrect:" +
                                                " \"{}\".", verificationCode)));
            }

            List<UserValidator.Error> valdErrors = UserValidator.validatePassword(updatedUser.getPassword());
            if (valdErrors.size() > 0) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                        EndpointsUtils.ResourceValidationUtils
                                                .createResourceValidationErrorsResponseMessage(
                                                        ENDPOINT_TYPE.USERS, valdErrors))));
            }

            prepStmt = conn.prepareStatement("UPDATE " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE + " SET passw_hash = generate_password_hash(?) WHERE " + whereClause);
            prepStmt.setString(1, updatedUser.getPassword());
            if (countryCode != 0 && phoneNumber != null) {
                prepStmt.setInt(2, countryCode);
                prepStmt.setString(3, phoneNumber);
            } else {
                prepStmt.setString(2, emailAddress);
            }
            prepStmt.executeUpdate();

            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in resetUserPasswordRequest(): {}",
                                    e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("user", usersJsonObje);
        rootJsonObje.put("message", "User updated.");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    /**
     * Check if an employee or recruiter users exists by ID.
     * @return The account type of the user or null if no user was found.
     */
    public static User.AccountType checkIfAUserExistsById(Connection conn, long userId) throws SQLException {
        PreparedStatement prepStmt = conn.prepareStatement("SELECT id FROM " + DbConstants.SQL.Users.TBL_USER_RECRUITER + " WHERE id = ?");
        prepStmt.setLong(1, userId);
        ResultSet reslSet = prepStmt.executeQuery();
        User.AccountType accountType = null;
        if (reslSet.next()) {
            accountType = User.AccountType.RECRUITER;
        } else {
            prepStmt = conn.prepareStatement("SELECT id FROM " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE + " WHERE id = ?");
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();
            if (reslSet.next()) {
                accountType = User.AccountType.EMPLOYEE;
            }
        }
        return accountType;
    }

    /**
     * Check if an employee or recruiter users exists by ID and account type.
     */
    public static boolean checkIfAUserExistsByIdAndAccountType(Connection conn, long userId, User.AccountType accountType) throws SQLException {
        return getUserByIdAndAccountType(conn, userId, accountType) != null;
    }

    /**
     * Get a user by ID and account type.
     */
    public static JSONObject getUserByIdAndAccountType(Connection conn, long userId, User.AccountType userAccountType) throws SQLException {
        String tableName = null;
        if (userAccountType == User.AccountType.RECRUITER) {
            tableName = DbConstants.SQL.Users.TBL_USER_RECRUITER;
        } else if (userAccountType == User.AccountType.EMPLOYEE) {
            tableName = DbConstants.SQL.Users.TBL_USER_EMPLOYEE;
        } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
            tableName = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM;
        }

        String selectColumns = "name,first_name,last_name";
        if (true) {
            selectColumns += ",email_address,phone_number";
        }
        PreparedStatement prepStmt = conn.prepareStatement("SELECT row_to_json(sq) FROM (SELECT " + selectColumns + " FROM " + tableName + " WHERE id = ?) sq;");
        prepStmt.setLong(1, userId);
        ResultSet reslSet = prepStmt.executeQuery();
        if (reslSet.next()) {
            JSONObject rowToJsonObje = new JSONObject(reslSet.getString("row_to_json"));
            rowToJsonObje = finalizeUserJsonObject(rowToJsonObje);
            SQLManager.closeAllQuietly(reslSet, prepStmt);
            return rowToJsonObje;
        }
        SQLManager.closeAllQuietly(reslSet, prepStmt);
        return null;
    }

    /**
     * Helper to check if the value of a column in the user table exists.
     * @param column Column to check value against.
     * @param value Value to check.
     */
    private static CommonResponseBody checkIfUserColumnValueExistsHelper(String column, String value) {
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;

        try (Connection conn = SQLManager.getConnection(true)) {
            prepStmt = conn.prepareStatement("SELECT id FROM " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE + " WHERE " +
                    column + " = ?");
            prepStmt.setString(1, value);
            reslSet = prepStmt.executeQuery();
            return new CommonResponseBody(new String[] { (reslSet.next()) ? "true" : "false" });
        } catch (SQLException e) {
            return new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                    "Failed to execute query in checkIfUserColumnValueExistsHelper(): {}", e.toString()));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
    }

    /**
     * Get the type of a user identity entity.
     * @param userIdentityEntity A user phone number, email address or name
     * @return A {@link USER_IDENTITY_ENTITIES}
     */
    protected static USER_IDENTITY_ENTITIES getUserIdentityEntity(String userIdentityEntity) {
        if (userIdentityEntity.matches("^[0-9\\s()-+]+$")) {
            return USER_IDENTITY_ENTITIES.PHONE_NUMBER;
        } else if (userIdentityEntity.contains("@")) {
            return USER_IDENTITY_ENTITIES.EMAIL_ADDRESS;
        } else {
            return USER_IDENTITY_ENTITIES.NAME;
        }
    }

    /**
     * Execute the is user verified update.
     * @param userId The ID of the user
     * @param isVerified Whether or not the user is verified
     */
    public static CommonResponseBody executeIsUserVerifiedUpdate(Connection connection, long userId,
                                                                 boolean isVerified) {
        PreparedStatement prepStmt = null;
        try {
            prepStmt = connection.prepareStatement("UPDATE " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE +
                    " SET is_verified = ? WHERE id = ?");
            prepStmt.setBoolean(1, isVerified);
            prepStmt.setLong(2, userId);
            prepStmt.executeUpdate();
        } catch (SQLException e) {
            return new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                    "Failed to execute query in executeIsUserVerifiedUpdate(): {}", e.toString()));
        } finally {
            SQLManager.closeQuietly(prepStmt);
        }
        return new CommonResponseBody();
    }

}
