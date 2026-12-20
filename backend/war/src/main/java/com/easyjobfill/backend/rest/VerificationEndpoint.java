package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.base.BackendConstants;
import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.model.User;
import com.easyjobfill.backend.util.*;
import com.easyjobfill.backend.validation.UserValidator;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import javax.mail.MessagingException;
import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.*;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.Response;
import java.io.File;
import java.io.IOException;
import java.sql.*;
import java.util.Date;
import java.util.List;

import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.*;
import static com.easyjobfill.backend.rest.ServerFatalEndpointsRequestError.TYPE.ACTION_FAILED;
import static com.easyjobfill.backend.rest.ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION;

/**
 * The verification endpoint
 */
@Path("/verification")
public class VerificationEndpoint {
    private static final Logger LOGGER = LoggerFactory.getLogger(VerificationEndpoint.class);
    /**
     * The time until a verification code expires
     */
    private static final long VERIFICATION_CODE_EXPIRATION_TIME = TimeUnits.ONE_MINUTE * 15;
    private static final long VERIFICATION_TOKEN_EXPIRATION_TIME = TimeUnits.ONE_DAY * 6;
    /**
     * The time at which to send a new verification email after account creation if the user is not yet verified
     */
    private static final long VERIFICATION_TOKEN_RESEND_AFTER_ACCOUNT_CREATION_TIME = TimeUnits.ONE_DAY * 3;

    /**
     * The period of which consecutive verification code or token requests are counted. (Applies to both the phone number and
     * email address contact entities. Also applies to both per contact entity and per IP address requests)
     */
    private static final long CONSECUTIVE_VERIFICATION_CODE_REQUEST_COUNT_PERIOD = TimeUnits.THIRTY_MINUTES;
    /**
     * The maximum number of verification code requests allowed during the consecutive verification code or token request count
     * period. (Applies to both the phone number and email address contact entities. Also applies to both per contact
     * entity and per IP address requests)
     */
    private static final int MAXIMUM_CONSECUTIVE_VERIFICATION_CODE_REQUESTS = 6;
    // Note: We set this really low until the maximum request threshold message is added in the app.
    private static final long CONSECUTIVE_VERIFICATION_TOKEN_REQUEST_COUNT_PERIOD = 1 * 60000; // old: TimeUnits.THIRTY_MINUTES
    private static final int MAXIMUM_CONSECUTIVE_VERIFICATION_TOKEN_REQUESTS = 1;

    /**
     * The minimum interval between verification code requests
     */
    private static final long VERIFICATION_CODE_REQUEST_MINIMUM_INTERVAL = TimeUnits.THIRTY_SECONDS;
    private static final long VERIFICATION_TOKEN_REQUEST_MINIMUM_INTERVAL = TimeUnits.THIRTY_SECONDS;

    @GET @Path("/phone_number_and_email_address_codes/{userNameOrEmailAddress}/{userAccountType: (recruiter|employee|search_firm)}")
    @Produces("application/json")
    public Response requestEmailAddressVerificationCodeRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                                               @PathParam("userNameOrEmailAddress") String userNameOrEmailAddress,
                                                               @PathParam("userAccountType") String userAccountTypeStrn) {
        if (!EndpointRequestAuthenticationUtils.isEndpointGeneralSecretKeyValid(reqs, hh)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "Authentication key invalid.")));
        } else if (userNameOrEmailAddress == null || userNameOrEmailAddress.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Request email address verification code request: Parameter \"userNameOrEmailAddress\" null or empty.")));
        }

        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());

        JSONObject userJsonObje = null;
        try (Connection conn = SQLManager.getConnection(true)) {
            UsersEndpoint.USER_IDENTITY_ENTITIES userIdentityEntity = UsersEndpoint.getUserIdentityEntity(userNameOrEmailAddress);
            if (userIdentityEntity == UsersEndpoint.USER_IDENTITY_ENTITIES.NAME) {
                userJsonObje = UsersEndpoint.executeGetUserByNameQuery(conn, userNameOrEmailAddress, userAccountType, new String[] { "email_address" });
            } else if (userIdentityEntity == UsersEndpoint.USER_IDENTITY_ENTITIES.EMAIL_ADDRESS) {
                userJsonObje = UsersEndpoint.executeGetUserByEmailAddressQuery(conn, userNameOrEmailAddress, userAccountType, new String[] { "email_address" });
            }
            if (userJsonObje == null) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        new CommonResponseBody(new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                "User with " + userIdentityEntity.getClientRepresentationString() +" \"{}\" not found.", userNameOrEmailAddress)));
            }
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in requestEmailAddressVerificationCodeRequest(): {}",
                                    e.toString())));
        }

        CommonResponseBody commRespBody = requestEmailAddressVerificationCodeOrTokenRequestHelper(reqs, hh,
                false, userJsonObje.getString("emailAddress"), false);
        if (commRespBody.getEndpointsRequestError() != null) {
            if (commRespBody.getEndpointsRequestError() instanceof ClientGeneralEndpointsRequestError) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(commRespBody);
            } else if (commRespBody.getEndpointsRequestError() instanceof ServerFatalEndpointsRequestError) {
                commRespBody.addPostMessageArguments("requestEmailAddressVerificationCodeRequest");
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor
                                .processServerFatalEndpointsRequestErrorAndGetCommonResponseBody((
                                        ServerFatalEndpointsRequestError) commRespBody.getEndpointsRequestError()));
            }
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(commRespBody);
        }
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(commRespBody.getSubresult().getData());
    }

    /**
     * Same as
     * {@link #requestEmailAddressVerificationCodeOrTokenRequestHelper(HttpServletRequest, HttpHeaders, boolean, String, boolean)}
     * except check the IP address minimum interval by default.
     */
    public CommonResponseBody requestEmailAddressVerificationCodeOrTokenRequestHelper(HttpServletRequest reqs,
                                                                                      HttpHeaders hh,
                                                                                      boolean requestToken,
                                                                                      String emailAddress,
                                                                    boolean requestHighLevelSecurityVerificationCode) {
        return requestEmailAddressVerificationCodeOrTokenRequestHelper(reqs, hh, requestToken, emailAddress,
                requestHighLevelSecurityVerificationCode, true);
    }

    /**
     * Request email address verification code or token request helper
     */
    public CommonResponseBody requestEmailAddressVerificationCodeOrTokenRequestHelper(HttpServletRequest reqs,
                                                                                      HttpHeaders hh,
                                                                                      boolean requestToken,
                                                                                      String emailAddress,
                                                                                      boolean requestHighLevelSecurityVerificationCode,
                                                                                      boolean checkIpAddressMinimumInterval) {
        CommonResponseBody commRespBody = EndpointsUtils.ResourceValidationUtils.ensureNecessaryConfigurationsAreInitialized();
        if (commRespBody.getEndpointsRequestError() instanceof ServerFatalEndpointsRequestError) {
            return commRespBody;
        }

        /*List<UserValidator.Error> valdErrors = UserValidator.validateEmailAddress(emailAddress);
        if (valdErrors.size() > 0) {
            return new CommonResponseBody(new ClientGeneralEndpointsRequestError(INVALID_PARAMETERS,
                    EndpointsUtils.ResourceValidationUtils.createResourceValidationErrorsResponseMessage(
                            ENDPOINT_TYPE.VERIFICATION, valdErrors)));
        }*/

        String verfReqsTable;
        String codeOrTokenText;
        String verfCodeOrToken;
        long verfCodeOrTokenReqsIntrvl;
        if (requestToken) {
            verfReqsTable = DbConstants.SQL.Verification.TBL_VERIFICATION_TOKEN_REQUESTS;
            codeOrTokenText = "token";
            verfCodeOrToken = SecureRandomUtils.generateNSecureRandomLowercaseLettersAndNumbers(32);
            verfCodeOrTokenReqsIntrvl = VERIFICATION_TOKEN_REQUEST_MINIMUM_INTERVAL;
        } else {
            verfReqsTable = DbConstants.SQL.Verification.TBL_VERIFICATION_CODE_REQUESTS;
            codeOrTokenText = "code";
            verfCodeOrToken = (requestHighLevelSecurityVerificationCode) ?
                    SecureRandomUtils.generateNSecureRandomUppercaseLetters(8) :
                    String.valueOf(SecureRandomUtils.generateNSecureRandomDigits(6));
            verfCodeOrTokenReqsIntrvl = VERIFICATION_CODE_REQUEST_MINIMUM_INTERVAL;
        }

        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try (Connection conn = SQLManager.getConnection(false)) {
            long reqrWaitTime = checkIfMaxConsecutiveVerificationCodeOrTokenRequestLimitReachedAgainstIpAddress(
                    UsersEndpoint.USER_IDENTITY_ENTITIES.EMAIL_ADDRESS, conn, requestToken, EndpointsUtils.ResourceUtils.getClientValidIpAddress(reqs, hh));
            if (reqrWaitTime != 0) {
                return new CommonResponseBody(new ClientGeneralEndpointsRequestError(
                        ClientGeneralEndpointsRequestError.TYPE.LIMIT_REACHED,
                        "The email address verification " + codeOrTokenText +
                                " request limit has been reached. Please wait {} to request a new email address " +
                                "verification code.",
                        DateUtils.formatMillisecondsToTimeWithUnit(reqrWaitTime)));
            }

            reqrWaitTime = checkIfMaxConsecutiveVerificationCodeOrTokenRequestLimitReachedAgainstContactEntity(conn,
                    requestToken, 0, null, emailAddress, requestHighLevelSecurityVerificationCode);
            if (reqrWaitTime != 0) {
                return new CommonResponseBody(
                        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.LIMIT_REACHED,
                                "The verification " + codeOrTokenText +
                                        " request limit for this email address has been reached. Please wait {} to " +
                                        "request a new verification code for this email address.",
                                DateUtils.formatMillisecondsToTimeWithUnit(reqrWaitTime)));
            }

            if (checkIpAddressMinimumInterval) {
                prepStmt = conn.prepareStatement("SELECT email_address_verification_" + codeOrTokenText +
                        "_requested_at FROM " + verfReqsTable + " WHERE ip_address = ?::inet");
                prepStmt.setString(1, EndpointsUtils.ResourceUtils.getClientValidIpAddress(reqs, hh));
                reslSet = prepStmt.executeQuery();
                if (reslSet.next()) {
                    Date emailAddrVerfCodeReqsAt = reslSet.getTimestamp("email_address_verification_" +
                            codeOrTokenText + "_requested_at", DateUtils.getUTCCalendar());
                    if (emailAddrVerfCodeReqsAt != null) {
                        long currTimeVerfCodeReqsAtTimeDelta = System.currentTimeMillis() -
                                emailAddrVerfCodeReqsAt.getTime();
                        if (currTimeVerfCodeReqsAtTimeDelta < verfCodeOrTokenReqsIntrvl) {
                            return new CommonResponseBody(new ClientGeneralEndpointsRequestError(
                                    ClientGeneralEndpointsRequestError.TYPE.MINIMUM_INTERVAL_NOT_ELAPSED,
                                    "Please wait {} to request a new verification " + codeOrTokenText + ".",
                                    DateUtils.formatMillisecondsToTimeWithUnit(
                                            verfCodeOrTokenReqsIntrvl - currTimeVerfCodeReqsAtTimeDelta)));
                        }
                    }
                }
            }

            String stmt;
            if (requestToken) {
                stmt = "INSERT INTO " + DbConstants.SQL.Verification.TBL_EMAIL_ADDRESS_VERIFICATION_TOKEN +
                        " (email_address, verification_token, created_at) VALUES (?, ?, ?) ON CONFLICT (email_address) DO UPDATE SET" +
                        " verification_token = EXCLUDED.verification_token, created_at = EXCLUDED.created_at";
            } else {
                stmt = "INSERT INTO " + ((requestHighLevelSecurityVerificationCode) ?
                        DbConstants.SQL.Verification.TBL_HIGH_LEVEL_SECURITY_EMAIL_ADDRESS_VERIFICATION_CODE :
                        DbConstants.SQL.Verification.TBL_LOW_LEVEL_SECURITY_EMAIL_ADDRESS_VERIFICATION_CODE) +
                        " (email_address, verification_code, created_at) VALUES (?, ?, ?) ON CONFLICT (email_address) DO UPDATE SET" +
                        " verification_code = EXCLUDED.verification_code, created_at = EXCLUDED.created_at";
            }
            prepStmt = conn.prepareStatement(stmt);
            prepStmt.setString(1, emailAddress);
            prepStmt.setString(2, verfCodeOrToken);
            prepStmt.setTimestamp(3, new Timestamp(System.currentTimeMillis()), DateUtils.getUTCCalendar());
            prepStmt.executeUpdate();

            prepStmt = conn.prepareStatement("UPDATE " + verfReqsTable + " SET email_address_verification_" +
                    codeOrTokenText + "_requested_at = '" + DateUtils.toIso8601(new Date()) +
                    "' WHERE ip_address = ?::inet");
            prepStmt.setString(1, EndpointsUtils.ResourceUtils.getClientValidIpAddress(reqs, hh));
            prepStmt.executeUpdate();

            conn.commit();
        } catch (SQLException e) {
            return new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                    "Failed to execute query in {P}(): {}", e.toString()));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }

        if (BackendConstants.Development.DISABLE_VERIFICATION_CODE_USER_MESSAGING) {
            LOGGER.info("Verification " + codeOrTokenText + " requested for email address {}; verification " +
                    codeOrTokenText + ": {}", emailAddress, verfCodeOrToken);
        } else {
            if (requestToken) {
                String htmlFilePath = BackendConstants.PROJECT_REMOTE_SERVER_DATA_APP_PUBLIC_HTML_DIRECTORY + "/user-signup-email.html";
                String subj = "Welcome to " + BackendConstants.ORGANIZATION + "! Let's verify your email.";
                String verfUrl = "http://" + BackendConstants.CONNECTED_SERVER.getDomain() + ":8080" +
                        "/verification/tokens/" + verfCodeOrToken;
                try {
                    EmailUtils.sendEmail(emailAddress, null, subj, new File(htmlFilePath), emailAddress, verfUrl);
                } catch (IOException e) {
                    String mesg = "Failed to open file \"" + htmlFilePath + "\" in #requestEmailAddressVerificationCodeOrTokenRequestHelper: " + e;
                    LOGGER.error(mesg, e.toString());
                    return new CommonResponseBody(new ServerFatalEndpointsRequestError(ACTION_FAILED, mesg));
                } catch (MessagingException e) {
                    String mesg = "Failed to send verification " + codeOrTokenText + " email in #requestEmailAddressVerificationCodeOrTokenRequestHelper(): " + e;
                    LOGGER.error(mesg, e.toString());
                    return new CommonResponseBody(new ServerFatalEndpointsRequestError(ACTION_FAILED, mesg));
                }
            } else {
                RestApplication.EXECUTOR_SERVICE.submit(new Runnable() {
                    public void run() {
                        String subj = "Verification Code";
                        String htmlFilePath = BackendConstants.PROJECT_REMOTE_SERVER_DATA_APP_PUBLIC_HTML_DIRECTORY + "/notifications-email-template.html";
                        try {
                            EmailUtils.sendEmail(emailAddress, subj, new File(htmlFilePath), "Verification Code",
                                    "Your verification code is " + verfCodeOrToken + ".");
                        } catch (IOException e) {
                            LOGGER.error("Failed to open file \"" + htmlFilePath + "\" in #requestEmailAddressVerificationCodeOrTokenRequestHelper(): {}", e.toString());
                        } catch (MessagingException e) {
                            LOGGER.error("Failed to send email in #requestEmailAddressVerificationCodeOrTokenRequestHelper(): {}", e.toString());
                        }
                    }
                });
            }
        }
        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("status", "OK");
        rootJsonObje.put("message", "The email address verification " + codeOrTokenText + " has been sent successfully.");
        rootJsonObje.put("emailAddress", emailAddress);
        return new CommonResponseBody(new CommonResponseBody.Subresult(rootJsonObje));
    }

    /**
     * Check if the maximum consecutive verification code or token request limit has been reached against a contact entity.
     * @param connection The SQL connection to use for the SQL queries
     * @param checkAgainstEmailVerificationTokenInstead Whether or not to check against an email address verification
     *                                                  token instead of a the basic contact info check.
     * @param countryCode The country code the verification code is being requested for
     * @param phoneNumber The phone number the verification code is being requested for
     * @param emailAddress The email address the verification code is being requested for
     * @return The time until the next verification code of the respective contact entity can be requested if the limit
     *         has been reached or 0 if it has not.
     * @throws SQLException If a database transaction error occurred
     */
    private static long checkIfMaxConsecutiveVerificationCodeOrTokenRequestLimitReachedAgainstContactEntity(
            Connection connection, boolean checkAgainstEmailVerificationTokenInstead, int countryCode, String phoneNumber, String emailAddress,
            boolean isHighLevelSecurityVerificationCode) throws SQLException {
        String verfTable;
        String whereClause;
        boolean isPhoneNumbVerfCodeReqs = false;
        if (checkAgainstEmailVerificationTokenInstead) {
            verfTable = DbConstants.SQL.Verification.TBL_EMAIL_ADDRESS_VERIFICATION_TOKEN;

            whereClause = "email_address = ?";
        } else {
            isPhoneNumbVerfCodeReqs = countryCode != 0 && phoneNumber != null;

            if (isHighLevelSecurityVerificationCode) {
                verfTable = (isPhoneNumbVerfCodeReqs) ?
                        DbConstants.SQL.Verification.TBL_HIGH_LEVEL_SECURITY_PHONE_NUMBER_VERIFICATION_CODE :
                        DbConstants.SQL.Verification.TBL_HIGH_LEVEL_SECURITY_EMAIL_ADDRESS_VERIFICATION_CODE;
            } else {
                verfTable = (isPhoneNumbVerfCodeReqs) ?
                        DbConstants.SQL.Verification.TBL_LOW_LEVEL_SECURITY_PHONE_NUMBER_VERIFICATION_CODE :
                        DbConstants.SQL.Verification.TBL_LOW_LEVEL_SECURITY_EMAIL_ADDRESS_VERIFICATION_CODE;
            }

            whereClause = (isPhoneNumbVerfCodeReqs) ? "country_code = ? AND phone_number = ?" : "email_address = ?";
        }

        PreparedStatement prepStmt = connection.prepareStatement("SELECT * FROM " + verfTable + " WHERE " + whereClause);
        if (isPhoneNumbVerfCodeReqs) {
            prepStmt.setInt(1, countryCode);
            prepStmt.setString(2, phoneNumber);
        } else {
            prepStmt.setString(1, emailAddress);
        }
        ResultSet reslSet = prepStmt.executeQuery();

        if (reslSet.next()) {
            long consVerfReqsCountPerd;
            int maxConsVerfReqs;
            String codeOrTokenText;
            if (checkAgainstEmailVerificationTokenInstead) {
                consVerfReqsCountPerd = CONSECUTIVE_VERIFICATION_TOKEN_REQUEST_COUNT_PERIOD;
                maxConsVerfReqs = MAXIMUM_CONSECUTIVE_VERIFICATION_TOKEN_REQUESTS;
                codeOrTokenText = "token";
            } else {
                consVerfReqsCountPerd = CONSECUTIVE_VERIFICATION_CODE_REQUEST_COUNT_PERIOD;
                maxConsVerfReqs = MAXIMUM_CONSECUTIVE_VERIFICATION_CODE_REQUESTS;
                codeOrTokenText = "code";
            }

            Date consVerfReqsCountPerdStart = reslSet.getTimestamp("consecutive_verification_" + codeOrTokenText +
                    "_request_count_period_start", DateUtils.getUTCCalendar());
            long countPerdStartTimeCurrTimeDelta = (consVerfReqsCountPerdStart != null) ?
                    System.currentTimeMillis() - consVerfReqsCountPerdStart.getTime() : 0;
            if (consVerfReqsCountPerdStart != null && countPerdStartTimeCurrTimeDelta < consVerfReqsCountPerd) {
                if (reslSet.getInt("consecutive_verification_" + codeOrTokenText + "_request_count") >=
                        maxConsVerfReqs) {
                    return consVerfReqsCountPerd - countPerdStartTimeCurrTimeDelta;
                } else {
                    prepStmt = connection.prepareStatement("UPDATE " + verfTable + " SET consecutive_verification_" +
                            codeOrTokenText + "_request_count =" + " consecutive_verification_" + codeOrTokenText +
                            "_request_count + 1 WHERE " + whereClause);
                    if (isPhoneNumbVerfCodeReqs) {
                        prepStmt.setInt(1, countryCode);
                        prepStmt.setString(2, phoneNumber);
                    } else {
                        prepStmt.setString(1, emailAddress);
                    }
                    prepStmt.executeUpdate();
                }
            } else {
                prepStmt = connection.prepareStatement("UPDATE " + verfTable + " SET consecutive_verification_" +
                        codeOrTokenText + "_request_count = 1," + " consecutive_verification_" + codeOrTokenText +
                        "_request_count_period_start = '" + DateUtils.toIso8601(new Date()) + "' WHERE " + whereClause);
                if (isPhoneNumbVerfCodeReqs) {
                    prepStmt.setInt(1, countryCode);
                    prepStmt.setString(2, phoneNumber);
                } else {
                    prepStmt.setString(1, emailAddress);
                }
                prepStmt.executeUpdate();
            }
        }
        return 0;
    }

    /**
     * Check if the maximum consecutive verification code or token request limit has been reached against an IP address.
     * @param userIdentityEntityType The type of the user identity entity the verification code is being requested for
     * @param connection The SQL connection to use for the SQL queries
     * @param checkToken Whether or not to check against a token
     * @param ipAddress The IP address to check against
     * @return The time until the next verification code of the respective contact entity can be requested if the limit
     *         has been reached or 0 if it has not.
     * @throws SQLException If a database transaction error occurred
     */
    private static long checkIfMaxConsecutiveVerificationCodeOrTokenRequestLimitReachedAgainstIpAddress(
            UsersEndpoint.USER_IDENTITY_ENTITIES userIdentityEntityType, Connection connection, boolean checkToken,
            String ipAddress) throws SQLException {
        String verfReqsTable;
        if (checkToken) {
            verfReqsTable = DbConstants.SQL.Verification.TBL_VERIFICATION_TOKEN_REQUESTS;
        } else {
            verfReqsTable = DbConstants.SQL.Verification.TBL_VERIFICATION_CODE_REQUESTS;
        }
        PreparedStatement prepStmt = connection.prepareStatement("SELECT * FROM " + verfReqsTable +
                " WHERE ip_address = ?::inet");
        prepStmt.setString(1, ipAddress);
        ResultSet reslSet = prepStmt.executeQuery();

        // TODO: Current: Splitting up min interval check for phone number and email address

        String reqsCountColumn;
        String reqsCountPeriodStartColumn;
        long consVerfReqsCountPerd;
        int maxConsVerfReqs;
        if (checkToken) {
            reqsCountColumn = "consecutive_" + userIdentityEntityType + "_verification_token_request_count";
            reqsCountPeriodStartColumn = "consecutive_" + userIdentityEntityType +
                    "_verf_token_reqs_count_perd_start";
            consVerfReqsCountPerd = CONSECUTIVE_VERIFICATION_TOKEN_REQUEST_COUNT_PERIOD;
            maxConsVerfReqs = MAXIMUM_CONSECUTIVE_VERIFICATION_TOKEN_REQUESTS;
        } else {
            reqsCountColumn = "consecutive_" + userIdentityEntityType + "_verification_code_request_count";
            reqsCountPeriodStartColumn = "consecutive_" + userIdentityEntityType +
                    "_verf_code_request_count_period_start";
            consVerfReqsCountPerd = CONSECUTIVE_VERIFICATION_CODE_REQUEST_COUNT_PERIOD;
            maxConsVerfReqs = MAXIMUM_CONSECUTIVE_VERIFICATION_CODE_REQUESTS;
        }
        if (reslSet.next()) {
            Date consContEnttVerfCodeReqsCountPerdStart = reslSet.getTimestamp(reqsCountPeriodStartColumn,
                    DateUtils.getUTCCalendar());
            long currTimePeriodStartTimeDelta = (consContEnttVerfCodeReqsCountPerdStart != null) ?
                    System.currentTimeMillis() - consContEnttVerfCodeReqsCountPerdStart.getTime() : 0;
            if (consContEnttVerfCodeReqsCountPerdStart != null && currTimePeriodStartTimeDelta <
                    consVerfReqsCountPerd) {
                if (reslSet.getInt(reqsCountColumn) >= maxConsVerfReqs) {
                    return consVerfReqsCountPerd - currTimePeriodStartTimeDelta;
                } else {
                    prepStmt = connection.prepareStatement("UPDATE " + verfReqsTable + " SET " + reqsCountColumn +
                            " = " + reqsCountColumn + " + 1 WHERE ip_address = ?::inet");
                    prepStmt.setString(1, ipAddress);
                    prepStmt.executeUpdate();
                }
            } else {
                prepStmt = connection.prepareStatement("UPDATE " + verfReqsTable + " SET " + reqsCountColumn + " = 1, " +
                        reqsCountPeriodStartColumn + " = '" + DateUtils.toIso8601(new Date()) +
                        "' WHERE ip_address = ?::inet");
                prepStmt.setString(1, ipAddress);
                prepStmt.executeUpdate();
            }
        } else {
            prepStmt = connection.prepareStatement("INSERT INTO " + verfReqsTable + " (ip_address, " + reqsCountColumn +
                    ", " + reqsCountPeriodStartColumn + ") VALUES (?::inet, 1, '" +
                    DateUtils.toIso8601(new Date()) + "')");
            prepStmt.setString(1, ipAddress);
            prepStmt.executeUpdate();
        }
        return 0;
    }

    /**
     * Verify an email address verification code.
     */
    @POST @Path("/phone_number_and_email_address_codes/{userEmailAddress}/{verificationCode}")
    @Produces("application/json")
    public Response verifyEmailAddressVerificationCodeRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                                             @PathParam("userEmailAddress") String userEmailAddress,
                                                             @PathParam("verificationCode") String verificationCode) {
        if (!EndpointRequestAuthenticationUtils.isEndpointGeneralSecretKeyValid(reqs, hh)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "Authentication key invalid.")));
        } else if (userEmailAddress == null || userEmailAddress.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Verify email address verification code: Parameter \"userEmailAddress\"" +
                                            " null or empty.")));
        } else if (verificationCode == null || verificationCode.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Verify email address verification code: Parameter \"verificationCode\"" +
                                            " null or empty.")));
        } else if (!verificationCode.matches("[A-Z0-9]{6,8}$")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Verify email address verification code: Parameter \"verificationCode\"" +
                                            " invalid: \"{}\".", verificationCode)));
        }

        CommonResponseBody commRespBody = verifyEmailAddressVerificationCodeOrTokenRequestHelper(userEmailAddress,
                verificationCode, false);
        if (commRespBody.getEndpointsRequestError() != null) {
            if (commRespBody.getEndpointsRequestError() instanceof ClientGeneralEndpointsRequestError) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(commRespBody);
            } else if (commRespBody.getEndpointsRequestError() instanceof ServerFatalEndpointsRequestError) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor
                                .processServerFatalEndpointsRequestErrorAndGetCommonResponseBody((
                                        ServerFatalEndpointsRequestError) commRespBody.getEndpointsRequestError()));
            }
        }
        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(commRespBody);
    }

    /**
     * Verify an email address verification code request helper.
     */
    public CommonResponseBody verifyEmailAddressVerificationCodeOrTokenRequestHelper(String emailAddress, String verificationCodeOrToken,
                                                                   boolean isHighLevelSecurityVerificationCodeOrToken) {
        // if (!EndpointsUtils.ResourceValidationUtils.ensureNecessaryConfigurationsAreInitialized()) {
        //     return new CommonResponseBody( new ServerFatalEndpointsRequestError(ILLEGAL_STATE,
        //             "Failed to initialize configurations."));
        // }

        if (emailAddress != null) {
            List<UserValidator.Error> valdErrors = UserValidator.validateEmailAddress(emailAddress);
            if (valdErrors.size() > 0) {
                return new CommonResponseBody(new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                        EndpointsUtils.ResourceValidationUtils.createResourceValidationErrorsResponseMessage(
                                ENDPOINT_TYPE.VERIFICATION, valdErrors)));
            }
        }

        CommonResponseBody commRespBody;
        String isTokenValidStrn = "false";
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try (Connection conn = SQLManager.getConnection(false)) {
            commRespBody = executeEmailAddressVerificationCodeOrTokenQuery(conn, emailAddress, verificationCodeOrToken,
                    isHighLevelSecurityVerificationCodeOrToken);
            // Note that a ClientGeneralEndpointsRequestError means the token has expired.
            if (commRespBody.getEndpointsRequestError() == null ||
                    commRespBody.getEndpointsRequestError() instanceof ClientGeneralEndpointsRequestError) {
                if (commRespBody.getEndpointsRequestError() == null) {
                    CommonResponseBody.Subresult commRespBodySubr = commRespBody.getSubresult();
                    isTokenValidStrn = String.valueOf(commRespBodySubr != null &&
                            verificationCodeOrToken.equals(commRespBodySubr.getData()));
                }

                if (emailAddress == null) {
                    if (isTokenValidStrn.equals("true")) {
                        prepStmt = conn.prepareStatement("SELECT email_address FROM " +
                                DbConstants.SQL.Verification.TBL_EMAIL_ADDRESS_VERIFICATION_TOKEN +
                                " WHERE verification_token = ?");
                        prepStmt.setString(1, verificationCodeOrToken);
                        reslSet = prepStmt.executeQuery();
                        reslSet.next();
                        String emailAddr = reslSet.getString("email_address");
                        prepStmt = conn.prepareStatement("SELECT id FROM " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE +
                                " WHERE email_address = ?");
                        prepStmt.setString(1, emailAddr);
                        reslSet = prepStmt.executeQuery();
                        if (reslSet.next()) {
                            UsersEndpoint.executeIsUserVerifiedUpdate(conn, reslSet.getLong("id"), true);
                        }
                    }
                } else {
                    if (commRespBody.getEndpointsRequestError() instanceof ClientGeneralEndpointsRequestError || isTokenValidStrn.equals("true")){
                        executeDeleteEmailAddressVerificationCodeUpdate(conn, verificationCodeOrToken);
                    }
                }
            } else {
                return new CommonResponseBody(
                        (ServerFatalEndpointsRequestError) commRespBody.getEndpointsRequestError());
            }
            conn.commit();
            return new CommonResponseBody(new String[] { isTokenValidStrn });
        } catch (SQLException e) {
            return new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                    "Failed to execute query in verifyEmailAddressVerificationCodeOrTokenRequestHelper(): {}",
                    e.toString()));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
    }

    /**
     * Execute a phone number verification code query.
     * @param countryCode The country code of the verification code to query
     * @param phoneNumber The phone number of the verification code to query
     * @return The queried verification code
     */
    public static CommonResponseBody executePhoneNumberVerificationCodeQuery(int countryCode, String phoneNumber) {
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;

        try (Connection conn = SQLManager.getConnection(false)) {
            prepStmt = conn.prepareStatement("SELECT * FROM " + ((false) ?
                    DbConstants.SQL.Verification.TBL_HIGH_LEVEL_SECURITY_PHONE_NUMBER_VERIFICATION_CODE :
                    DbConstants.SQL.Verification.TBL_LOW_LEVEL_SECURITY_PHONE_NUMBER_VERIFICATION_CODE) +
                    " WHERE country_code = ? AND phone_number = ?");

            prepStmt.setInt(1, countryCode);
            prepStmt.setString(2, phoneNumber);
            reslSet = prepStmt.executeQuery();

            if (reslSet.next()) {
                if (System.currentTimeMillis() - reslSet.getTimestamp("created_at",
                        DateUtils.getUTCCalendar()).getTime() > VERIFICATION_CODE_EXPIRATION_TIME) {
                    conn.commit();
                    return new CommonResponseBody(new ClientGeneralEndpointsRequestError(
                            ClientGeneralEndpointsRequestError.TYPE.EXPIRED,
                            "The verification code for phone number {}{} has expired.", countryCode,
                            phoneNumber));
                }

                conn.commit();
                return new CommonResponseBody(new CommonResponseBody.Subresult(reslSet.getString(
                        "verification_code")));
            } else {
                conn.commit();
                return new CommonResponseBody();
            }
        } catch (SQLException e) {
            return new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                    "Failed to execute query in executePhoneNumberVerificationCodeQuery(): {}",
                    e.toString()));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
    }

    /**
     * Execute an email address verification code or token query.
     * @param emailAddress The email address of the verification code to query
     * @param verificationToken The verification token to query (if email address is null)
     * @return The queried verification code
     */
    public static CommonResponseBody executeEmailAddressVerificationCodeOrTokenQuery(
            Connection connection, String emailAddress, String verificationToken, boolean isHighLevelSecurityVerificationCode) {
        String verfTable;
        String whereClause;
        long verfCodeOrTokenExprTime;
        String codeOrTokenText;
        if (emailAddress == null) {
            verfTable = DbConstants.SQL.Verification.TBL_EMAIL_ADDRESS_VERIFICATION_TOKEN;
            whereClause = "verification_token = ?";
            verfCodeOrTokenExprTime = VERIFICATION_TOKEN_EXPIRATION_TIME;
            codeOrTokenText = "token";
        } else {
            verfTable = ((isHighLevelSecurityVerificationCode) ?
                    DbConstants.SQL.Verification.TBL_HIGH_LEVEL_SECURITY_EMAIL_ADDRESS_VERIFICATION_CODE :
                    DbConstants.SQL.Verification.TBL_LOW_LEVEL_SECURITY_EMAIL_ADDRESS_VERIFICATION_CODE);
            whereClause = "email_address = ?";
            verfCodeOrTokenExprTime = VERIFICATION_CODE_EXPIRATION_TIME;
            codeOrTokenText = "code";
        }

        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try {
            prepStmt = connection.prepareStatement("SELECT verification_" + codeOrTokenText + ", created_at FROM " +
                    verfTable + " WHERE " + whereClause);
            prepStmt.setString(1, (emailAddress == null) ? verificationToken : emailAddress);
            reslSet = prepStmt.executeQuery();
            if (reslSet.next()) {
                DevLogBackend.SQL.printSQLResultSetColumns(reslSet);
                // TODO: If the verification code doesn't get sent because of email failure, the created at date remains
                if (System.currentTimeMillis() - reslSet.getTimestamp("created_at", DateUtils.getUTCCalendar()).getTime() > verfCodeOrTokenExprTime) {
                    String mesg;
                    if (emailAddress == null) {
                        mesg = "The verification code for email address " + emailAddress + " has expired.";
                    } else {
                        mesg = "The verification URI has expired.";
                    }
                    return new CommonResponseBody(new ClientGeneralEndpointsRequestError(
                            ClientGeneralEndpointsRequestError.TYPE.EXPIRED, mesg));
                }

                return new CommonResponseBody(new CommonResponseBody.Subresult(reslSet.getString("verification_" + codeOrTokenText)));
            } else {
                return new CommonResponseBody();
            }
        } catch (SQLException e) {
            return new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                    "Failed to execute query in executeEmailAddressVerificationCodeOrTokenQuery(): {}",
                    e.toString()));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
    }

    /**
     * Execute the delete email address verification code update.
     * @param userEmailAddress The email address of the user to delete the verification code for
     */
    public static CommonResponseBody executeDeleteEmailAddressVerificationCodeUpdate(Connection connection,
                                                                                     String userEmailAddress) {
        PreparedStatement prepStmt = null;
        try {
            prepStmt = connection.prepareStatement("DELETE FROM " +
                    DbConstants.SQL.Verification.TBL_LOW_LEVEL_SECURITY_EMAIL_ADDRESS_VERIFICATION_CODE +
                    " WHERE email_address = ?");
            prepStmt.setString(1, userEmailAddress);
            prepStmt.executeUpdate();
        } catch (SQLException e) {
            return new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                    "Failed to execute query in executeDeleteEmailAddressVerificationTokenQuery(): {}",
                    e.toString()));
        } finally {
            SQLManager.closeQuietly(prepStmt);
        }
        return new CommonResponseBody();
    }

}
