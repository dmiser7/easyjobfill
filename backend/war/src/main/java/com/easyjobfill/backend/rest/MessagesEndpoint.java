package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.base.BackendConstants;
import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.endpoints.ExpoEndpointsRequestMaker;
import com.easyjobfill.backend.model.Message;
import com.easyjobfill.backend.model.User;
import com.easyjobfill.backend.util.*;
import com.easyjobfill.backend.validation.MessageValidator;
import org.json.JSONArray;
import org.json.JSONObject;

import javax.mail.MessagingException;
import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.*;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.Response;
import java.io.File;
import java.io.IOException;
import java.sql.*;
import java.util.List;

import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.*;
import static com.easyjobfill.backend.rest.ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION;

/**
 * The messages endpoint
 */
@Path("/messages")
public class MessagesEndpoint {
    private static final Logger LOGGER = new Logger(MessagesEndpoint.class);

    /**
     * Create a message request.
     */
    @POST @Path("/{senderUserId}/{senderUserAccountType: (recruiter|employee|search_firm)}")
    @Produces("application/json")
    public Response createMessageRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                         @PathParam("senderUserId") long senderUserId,
                                         @PathParam("senderUserAccountType") String senderUserAccountTypeStrn,
                                         Message message) {
        LOGGER.trace("Endpoint: createMessageRequest");
        User.AccountType senderUserAccountType = User.AccountType.valueOf(senderUserAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, senderUserId, senderUserAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        }

        List<MessageValidator.Error> vldtErrorList = MessageValidator.validate(message);
        if (vldtErrorList.size() > 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    EndpointsUtils.ResourceValidationUtils.createResourceValidationErrorsResponseMessage(ENDPOINT_TYPE.MESSAGES, vldtErrorList))));
        }

        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        JSONArray mesgThreadsJsonArray = null;
        JSONObject receiverUserJsonObje = null;
        String senderUserFullNameAndAccnType = null;
        try (Connection conn = SQLManager.getConnection(false)) {
            JSONObject senderUserJsonObje = UsersEndpoint.getUserByIdAndAccountType(conn, senderUserId, senderUserAccountType);
            if (senderUserJsonObje == null) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.NOT_FOUND,
                                "Sender user with ID {} does not exist.", senderUserId)));
            }
            if (message.getSentToUser().getAccountType() == senderUserAccountType && message.getSentToUser().getId() == senderUserId) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.NOT_ALLOWED,
                                "You cannot send a message to yourself.", message.getSentToUser().getId())));
            }
            boolean doesReceiverUserExist = UsersEndpoint.checkIfAUserExistsByIdAndAccountType(conn, message.getSentToUser().getId(), message.getSentToUser().getAccountType());
            if (!doesReceiverUserExist) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.NOT_FOUND,
                                "Receiver user with ID {} does not exist.", message.getSentToUser().getId())));
            }

            prepStmt = conn.prepareStatement("SELECT id,created_at FROM " +
                    DbConstants.SQL.Messages.TBL_MESSAGE_THREAD + " WHERE" +
                    " ( sent_from_user_" + senderUserAccountType.toString().toLowerCase() + "_id = ? AND" +
                    " sent_to_user_" + message.getSentToUser().getAccountType().toString().toLowerCase() + "_id = ? ) OR (" +
                    " sent_from_user_" + message.getSentToUser().getAccountType().toString().toLowerCase() + "_id = ? AND" +
                    " sent_to_user_" + senderUserAccountType.toString().toLowerCase() + "_id = ? )");
            prepStmt.setLong(1, senderUserId);
            prepStmt.setLong(2, message.getSentToUser().getId());
            prepStmt.setLong(3, message.getSentToUser().getId());
            prepStmt.setLong(4, senderUserId);
            reslSet = prepStmt.executeQuery();
            long messageThreadId = 0;
            if (reslSet.next()) {
                messageThreadId = reslSet.getLong("id");
            }

            if (messageThreadId == 0) {
                prepStmt = conn.prepareStatement("INSERT INTO " + DbConstants.SQL.Messages.TBL_MESSAGE_THREAD +
                        " (last_message_from_user_" + senderUserAccountType.toString().toLowerCase() + "_id,last_message_text,last_message_sent_at," +
                        "sent_from_user_" + senderUserAccountType.toString().toLowerCase() + "_id," +
                        "sent_to_user_" + message.getSentToUser().getAccountType().toString().toLowerCase() + "_id) VALUES (?,?,?,?,?)" +
                        "RETURNING id");
                prepStmt.setLong(1, senderUserId);
                prepStmt.setString(2, message.getMessageText());
                prepStmt.setTimestamp(3, new Timestamp(System.currentTimeMillis()), DateUtils.getUTCCalendar());
                prepStmt.setLong(4, senderUserId);
                prepStmt.setLong(5, message.getSentToUser().getId());
                prepStmt.execute();
                reslSet = prepStmt.getResultSet();
                if (reslSet.next()) {
                    messageThreadId = reslSet.getLong("id");
                }
            } else {
                prepStmt = conn.prepareStatement("UPDATE " + DbConstants.SQL.Messages.TBL_MESSAGE_THREAD +
                        " SET last_message_from_user_" + senderUserAccountType.toString().toLowerCase() + "_id = ?, last_message_text = ?, last_message_sent_at = ? WHERE" +
                    " ( sent_from_user_" + senderUserAccountType.toString().toLowerCase() + "_id = ? AND" +
                    " sent_to_user_" + message.getSentToUser().getAccountType().toString().toLowerCase() + "_id = ? ) OR (" +
                    " sent_from_user_" + message.getSentToUser().getAccountType().toString().toLowerCase() + "_id = ? AND" +
                    " sent_to_user_" + senderUserAccountType.toString().toLowerCase() + "_id = ? )");
                prepStmt.setLong(1, senderUserId);
                prepStmt.setString(2, message.getMessageText());
                prepStmt.setTimestamp(3, new Timestamp(System.currentTimeMillis()), DateUtils.getUTCCalendar());
                prepStmt.setLong(4, senderUserId);
                prepStmt.setLong(5, message.getSentToUser().getId());
                prepStmt.setLong(6, message.getSentToUser().getId());
                prepStmt.setLong(7, senderUserId);
                prepStmt.executeUpdate();
            }

            prepStmt = conn.prepareStatement("INSERT INTO " + DbConstants.SQL.Messages.TBL_MESSAGE +
                    " (message_thread_id,message_text,sent_from_user_" + senderUserAccountType.toString().toLowerCase() + "_id," +
                    "sent_to_user_" + message.getSentToUser().getAccountType().toString().toLowerCase() + "_id) VALUES (?,?,?,?)");
            prepStmt.setLong(1, messageThreadId);
            prepStmt.setString(2, message.getMessageText());
            prepStmt.setLong(3, senderUserId);
            prepStmt.setLong(4, message.getSentToUser().getId());
            prepStmt.executeUpdate();

            String whereClause = "id = " + messageThreadId;
            mesgThreadsJsonArray = executeGetMessageThreadsQueryHelper(conn, whereClause);

            JSONObject recvrUserLogJsonObje = UsersEndpoint.executeGetUserLogQuery(conn, message.getSentToUser().getId(), message.getSentToUser().getAccountType());
            //JSONObject senderUserLogJsonObje = UsersEndpoint.executeGetUserLogQuery(conn, senderUserId, senderUserAccountType);
            String accntTypeFrmtd = senderUserAccountType == User.AccountType.RECRUITER ? "Recruiter" : "Employer";
            senderUserFullNameAndAccnType = senderUserJsonObje.getString("firstName") + " " + senderUserJsonObje.getString("lastName") + " (" + accntTypeFrmtd + ")";
            // The expo push notification may be null for a user, for some reason (like if using an emulator as push
            // notifications are not allowed on emulators). On a real device, it almost never should be however
            // because as soon as a user logs in, his Expo push notifications token is saved in the database forever.
            // Also note, a user's Expo push notifications token is updated on every log in.
            if (!recvrUserLogJsonObje.isNull("expoPushNotificationsToken")) {
                String expoPushNotificationsToken = recvrUserLogJsonObje.getString("expoPushNotificationsToken");
                ExpoEndpointsRequestMaker.makeSendPushNotificationRequest(expoPushNotificationsToken, "New message from " + senderUserFullNameAndAccnType,
                        message.getMessageText(), null);
            }

            receiverUserJsonObje = UsersEndpoint.executeGetUserByIdQuery(conn, message.getSentToUser().getId(), message.getSentToUser().getAccountType(),
                    new String[] { "first_name", "last_name", "email_address" });
            if (receiverUserJsonObje == null) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        new CommonResponseBody(new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                "User with ID \"{}\" not found in MessagesEndpoint#createMessageRequest().", message.getSentToUser().getId())));
            }

            conn.commit();
        } catch (IOException | SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in #createMessageRequest(): {}", e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }

        String toEmailAddress = receiverUserJsonObje.getString("emailAddress");
        if (toEmailAddress != null && !toEmailAddress.equals("")) {
            String finalSenderUserFullNameAndAccnType = senderUserFullNameAndAccnType;
            RestApplication.EXECUTOR_SERVICE.submit(new Runnable() {
                public void run() {
                    String subj = "New Message";
                    String htmlFilePath = BackendConstants.PROJECT_REMOTE_SERVER_DATA_APP_PUBLIC_HTML_DIRECTORY + "/notifications-email-template.html";
                    try {
                        EmailUtils.sendEmail(toEmailAddress, subj, new File(htmlFilePath), "New Message",
                                "You have a new message from " + finalSenderUserFullNameAndAccnType + ": \"" + message.getMessageText() + "\"");
                    } catch (IOException e) {
                        LOGGER.error("Failed to open file \"" + htmlFilePath + "\" in #createMessageRequest(): {}", e.toString());
                    } catch (MessagingException e) {
                        LOGGER.error("Failed to send email in #createMessageRequest(): {}", e.toString());
                    }
                }
            });
        }

        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("messageThread", mesgThreadsJsonArray.getJSONObject(0));
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    /**
     * Get all message threads request.
     */
    @GET @Path("/threads/{userId}/{userAccountType: (recruiter|employee|search_firm)}")
    @Consumes("application/json") @Produces("application/json")
    public Response getMessageThreadsRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                             @PathParam("userId") long userId,
                                             @PathParam("userAccountType") String userAccountTypeStrn) {
        //LOGGER.trace("Endpoint: getMessageThreadsRequest");
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        }

        PreparedStatement prepStmt;
        ResultSet reslSet;
        try (Connection conn = SQLManager.getConnection(false)) {
            String tableName = null;
            if (userAccountType == User.AccountType.RECRUITER) {
                tableName = DbConstants.SQL.Users.TBL_USER_RECRUITER;
            } else if (userAccountType == User.AccountType.EMPLOYEE) {
                tableName = DbConstants.SQL.Users.TBL_USER_EMPLOYEE;
            } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                tableName = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM;
            }
            prepStmt = conn.prepareStatement("SELECT id FROM " + tableName + " WHERE id = ?");
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();
            if (!reslSet.next()) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.NOT_FOUND,
                                "User with ID {} does not exist.", userId)));
            }

            JSONArray mesgThreadsJsonArray = executeGetMessageThreadsQuery(conn, userId, userAccountType);
            JSONObject rootJsonObje = new JSONObject();
            rootJsonObje.put("messageThreads", mesgThreadsJsonArray);
            rootJsonObje.put("userId", userId);

            conn.commit();
            return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in #getMessageThreadsRequest(): {}", e.toString())));
        }
    }

    /**
     * Get messages for a message thread request.
     */
    @GET @Path("/{messageThreadId}/{userId}/{userAccountType: (recruiter|employee|search_firm)}")
    @Consumes("application/json") @Produces("application/json")
    public Response getMessageThreadMessagesRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                                    @PathParam("messageThreadId") long messageThreadId,
                                                    @PathParam("userId") long userId,
                                                    @PathParam("userAccountType") String userAccountTypeStrn) {
        //LOGGER.trace("Endpoint: getMessageThreadMessagesRequest");
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        }
        if (messageThreadId == 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Get all messages for a message thread request: Parameter \"messageThreadId\" not set.")));
        }

        PreparedStatement prepStmt;
        ResultSet reslSet;
        try (Connection conn = SQLManager.getConnection(false)) {
            String tableName = null;
            if (userAccountType == User.AccountType.RECRUITER) {
                tableName = DbConstants.SQL.Users.TBL_USER_RECRUITER;
            } else if (userAccountType == User.AccountType.EMPLOYEE) {
                tableName = DbConstants.SQL.Users.TBL_USER_EMPLOYEE;
            } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                tableName = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM;
            }
            prepStmt = conn.prepareStatement("SELECT id FROM " + tableName + " WHERE id = ?");
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();
            if (!reslSet.next()) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.NOT_FOUND,
                                "User with ID {} does not exist.", userId)));
            }

            JSONArray mesgsJsonArray = executeGetMessagesQuery(conn, messageThreadId);
            JSONObject rootJsonObje = new JSONObject();
            rootJsonObje.put("messages", mesgsJsonArray);
            rootJsonObje.put("messageThreadId", messageThreadId);
            rootJsonObje.put("userId", userId);

            conn.commit();
            return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in #getMessageThreadMessagesRequest(): {}", e.toString())));
        }
    }

    /**
     * Delete a message request.
     */
//    @DELETE @Path("/{jobId}/{userId}")
//    @Consumes("application/json") @Produces("application/json")
//    public Response deleteMessageRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
//                                          @PathParam("jobId") long jobId,
//                                          @PathParam("userId") long userId) {
//        LOGGER.trace("Endpoint: deleteMessageRequest");
//        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
//        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
//            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
//                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
//                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
//        }
//
//        PreparedStatement prepStmt = null;
//        try (Connection conn = SQLManager.getConnection(false)) {
//            JSONObject jobJsonObje = executeGetMessageQuery(conn, jobId);
//            if (jobJsonObje == null) {
//                conn.commit();
//                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
//                        new CommonResponseBody(new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
//                                "job with ID \"{}\" not found.", jobId)));
//            }
//
//            Timestamp deltdAt = new Timestamp(System.currentTimeMillis());
////            prepStmt = conn.prepareStatement("UPDATE " + DbConstants.SQL.Videos.TBL_VIDEO +
////                    " SET deleted_at = ? WHERE parent_job_id = ?");
////            prepStmt.setTimestamp(1, deltdAt, DateUtils.getUTCCalendar());
////            prepStmt.setLong(2, jobId);
//
//            prepStmt = conn.prepareStatement("UPDATE " + DbConstants.SQL.Jobs.TBL_JOB + " SET deleted_at = ? WHERE id = ?");
//            prepStmt.setTimestamp(1, deltdAt, DateUtils.getUTCCalendar());
//            prepStmt.setLong(2, jobId);
//
//            prepStmt.executeUpdate();
//
//            conn.commit();
//        } catch (SQLException e) {
//            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
//                    new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
//                            "Failed to execute query in #deleteMessageRequest(): {}", e.toString())));
//        } finally {
//            SQLManager.closeQuietly(prepStmt);
//        }
//        JSONObject rootJsonObje = new JSONObject();
//        rootJsonObje.put("status", "OK");
//        rootJsonObje.put("message", "Job with ID \"" + jobId + "\" deleted.");
//        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
//    }

    /**
     * Execute the get message threads query.
     * @param connection The connection to use
     * @param queryUserId The ID of the user to query against
     * @return The message threads JSON array or an array list if the user has none
     * @throws SQLException If the transaction failed
     */
    public static JSONArray executeGetMessageThreadsQuery(Connection connection, long queryUserId, User.AccountType queryUserAccountType) throws SQLException {
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        JSONArray mesgThreadsJsonArray;
        try {
            String whereClause = "( sent_from_user_" + queryUserAccountType.toString().toLowerCase() + "_id = " + queryUserId + " OR" +
                    " sent_to_user_" + queryUserAccountType.toString().toLowerCase() + "_id = " + queryUserId + ")";
            mesgThreadsJsonArray = executeGetMessageThreadsQueryHelper(connection, whereClause);
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        return mesgThreadsJsonArray;
    }

    /**
     * Execute the get message threads query.
     * @param connection The connection to use
     * @return The message threads JSON array or an array list if the user has none
     * @throws SQLException If the transaction failed
     */
    public static JSONArray executeGetMessageThreadsQueryHelper(Connection connection,String whereClause) throws SQLException {
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        JSONArray mesgThreadsJsonArray = new JSONArray();
        try {
            prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM" +
                    " (SELECT id,sent_from_user_recruiter_id,sent_from_user_employee_id,sent_from_user_search_firm_id," +
                    "sent_to_user_recruiter_id,sent_to_user_employee_id,sent_to_user_search_firm_id," +
                    "last_message_from_user_recruiter_id,last_message_from_user_employee_id,last_message_from_user_search_firm_id," +
                    "last_message_text,last_message_sent_at FROM " +
                    DbConstants.SQL.Messages.TBL_MESSAGE_THREAD + " WHERE " + whereClause + " ORDER BY last_message_sent_at DESC) sq;");
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                JSONObject valueJsonObje = new JSONObject(reslSet.getString(1));
                DevLogger.log("valueJsonObje", valueJsonObje.toString(4));
                valueJsonObje = finalizeMessageThreadJsonObject(valueJsonObje);
                mesgThreadsJsonArray.put(valueJsonObje);
            }
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }

        for (int i = 0; i < mesgThreadsJsonArray.length(); i++) {
            JSONObject mesgThreadJsonObje = mesgThreadsJsonArray.getJSONObject(i);
            long lastMesgFromUsedId = 0;
            User.AccountType lastMesUserAccountType = null;
            if (!mesgThreadJsonObje.isNull("lastMessageFromUserRecruiterId")) {
                lastMesgFromUsedId = mesgThreadJsonObje.getLong("lastMessageFromUserRecruiterId");
                lastMesUserAccountType = User.AccountType.RECRUITER;
            } else if (!mesgThreadJsonObje.isNull("lastMessageFromUserEmployeeId")) {
                lastMesgFromUsedId = mesgThreadJsonObje.getLong("lastMessageFromUserEmployeeId");
                lastMesUserAccountType = User.AccountType.EMPLOYEE;
            } else if (!mesgThreadJsonObje.isNull("lastMessageFromUserSearchFirmId")) {
                lastMesgFromUsedId = mesgThreadJsonObje.getLong("lastMessageFromUserSearchFirmId");
                lastMesUserAccountType = User.AccountType.SEARCH_FIRM;
            }

            JSONObject lastMesgJsonObje = new JSONObject();
            JSONObject lastMesgSendFromUserJsonObje = new JSONObject();
            lastMesgSendFromUserJsonObje.put("id", lastMesgFromUsedId);
            lastMesgSendFromUserJsonObje.put("accountType", lastMesUserAccountType.getJsonKeyName());
            lastMesgJsonObje.put("text", mesgThreadJsonObje.getString("lastMessageText"));
            lastMesgJsonObje.put("sentAt", mesgThreadJsonObje.getString("lastMessageSentAt"));
            lastMesgJsonObje.put("sentFromUser", lastMesgSendFromUserJsonObje);
            mesgThreadJsonObje.put("lastMessage", lastMesgJsonObje);
            mesgThreadJsonObje.remove("lastMessageFromUserRecruiterId");
            mesgThreadJsonObje.remove("lastMessageFromUserEmployeeId");
            mesgThreadJsonObje.remove("lastMessageFromUserSearchFirmId");
            mesgThreadJsonObje.remove("lastMessageText");
            mesgThreadJsonObje.remove("lastMessageSentAt");

            long sentFromUsedId = 0;
            User.AccountType sentFromUserAccountType = null;
            if (!mesgThreadJsonObje.isNull("sentFromUserRecruiterId")) {
                sentFromUsedId = mesgThreadJsonObje.getLong("sentFromUserRecruiterId");
                sentFromUserAccountType = User.AccountType.RECRUITER;
            } else if (!mesgThreadJsonObje.isNull("sentFromUserEmployeeId")) {
                sentFromUsedId = mesgThreadJsonObje.getLong("sentFromUserEmployeeId");
                sentFromUserAccountType = User.AccountType.EMPLOYEE;
            } else if (!mesgThreadJsonObje.isNull("sentFromUserSearchFirmId")) {
                sentFromUsedId = mesgThreadJsonObje.getLong("sentFromUserSearchFirmId");
                sentFromUserAccountType = User.AccountType.SEARCH_FIRM;
            }
            long sentToUsedId = 0;
            User.AccountType sentToUserAccountType = null;
            if (!mesgThreadJsonObje.isNull("sentToUserRecruiterId")) {
                sentToUsedId = mesgThreadJsonObje.getLong("sentToUserRecruiterId");
                sentToUserAccountType = User.AccountType.RECRUITER;
            } else if (!mesgThreadJsonObje.isNull("sentToUserEmployeeId")) {
                sentToUsedId = mesgThreadJsonObje.getLong("sentToUserEmployeeId");
                sentToUserAccountType = User.AccountType.EMPLOYEE;
            } else if (!mesgThreadJsonObje.isNull("sentToUserSearchFirmId")) {
                sentToUsedId = mesgThreadJsonObje.getLong("sentToUserSearchFirmId");
                sentToUserAccountType = User.AccountType.SEARCH_FIRM;
            }
            JSONObject initiallySentFromUserJsonObje = UsersEndpoint.executeGetUserByIdQuery(connection, sentFromUsedId, sentFromUserAccountType);
            JSONObject initiallySentToUserJsonObje = UsersEndpoint.executeGetUserByIdQuery(connection, sentToUsedId, sentToUserAccountType);
            initiallySentFromUserJsonObje.put("accountType", sentFromUserAccountType.getJsonKeyName());
            initiallySentToUserJsonObje.put("accountType", sentToUserAccountType.getJsonKeyName());
            mesgThreadJsonObje.put("initiallySentFromUser", initiallySentFromUserJsonObje);
            mesgThreadJsonObje.put("initiallySentToUser", initiallySentToUserJsonObje);
            mesgThreadJsonObje.remove("sentFromUserRecruiterId");
            mesgThreadJsonObje.remove("sentToUserRecruiterId");
            mesgThreadJsonObje.remove("sentFromUserEmployeeId");
            mesgThreadJsonObje.remove("sentToUserEmployeeId");
            mesgThreadJsonObje.remove("sentFromUserSearchFirmId");
            mesgThreadJsonObje.remove("sentToUserSearchFirmId");
        }
        return mesgThreadsJsonArray;
    }

    /**
     * Execute the get messages query.
     * @param connection The connection to use
     * @return The jobs JSON array or an array list if the user has none
     * @throws SQLException If the transaction failed
     */
    public static JSONArray executeGetMessagesQuery(Connection connection, long messageThreadId) throws SQLException {
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        JSONArray valuesJsonArray = new JSONArray();
        try {
            String whereClause = "( message_thread_id = ? )";
            prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM (SELECT" +
                    " id,message_text,sent_from_user_recruiter_id,sent_from_user_employee_id,sent_from_user_search_firm_id,sent_at FROM " +
                    DbConstants.SQL.Messages.TBL_MESSAGE + " WHERE " + whereClause + " ORDER BY sent_at ASC) sq;");
            prepStmt.setLong(1, messageThreadId);
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                JSONObject mesgJsonObje = new JSONObject(reslSet.getString(1));
                mesgJsonObje = finalizeMessageJsonObject(mesgJsonObje);
                valuesJsonArray.put(mesgJsonObje);
            }
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        return valuesJsonArray;
    }

//    /**
//     * Same as {@link #executeGetMessageQuery(Connection, long, boolean)} except without a deleted jobs by
//     * default.
//     */
//    protected static JSONObject executeGetMessageQuery(Connection connection, long jobId) throws SQLException {
//        return executeGetMessageQuery(connection, jobId, false);
//    }
//
//    /**
//     * Execute the get job query.
//     * @param connection The connection to use
//     * @param jobId The ID of the job to query against
//     * @param includeDeleted Whether to include a deleted job
//     * @return The life JSON object or null if the job was not found
//     * @throws SQLException If the transaction failed
//     */
//    private static JSONObject executeGetMessageQuery(Connection connection, long jobId, boolean includeDeleted) throws SQLException {
//        PreparedStatement prepStmt = null;
//        ResultSet reslSet = null;
//        try {
//            String whereClause = "id = ?";
//            if (!includeDeleted) {
//                whereClause = "deleted_at IS NULL AND " + whereClause;
//            }
//            prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM (SELECT * FROM " +
//                    DbConstants.SQL.Jobs.TBL_JOB + " WHERE " + whereClause + ") sq;");
//            prepStmt.setLong(1, jobId);
//
//            reslSet = prepStmt.executeQuery();
//            if (reslSet.next()) {
//                JSONObject jobJsonObje = new JSONObject(reslSet.getString(1));
//                jobJsonObje = finalizeMessageJsonObject(jobJsonObje);
//                return jobJsonObje;
//            }
//        } finally {
//            SQLManager.closeAllQuietly(reslSet, prepStmt);
//        }
//        return null;
//    }

    /**
     * Finalize the job by executing the get users query for the pending invite co-creator or co-creator user IDs array
     * in a jobs JSON array them to each co_creators JSON object within it.
     * @return The JSON array with the pending invite co-creator or co-creator user IDs key replaced with a respective
     *         users array
     * @throws IllegalStateException If a JSON object in the JSON array does not contain a jsonObjectUserIdsKey key
     * @throws SQLException If an SQL error occurs
     */
    /*private static JSONArray finalizeMessageJsonObjectAndAppendWithUserData(Connection connection, JSONArray jobsJsonArray)
            throws IllegalStateException, SQLException {
        String pendInvtCoCreatorUserIdsJsonObjeKey = "pending_invite_co_creator_user_ids";
        String coCreatorUserIdsJsonObjeKey = "co_creator_user_ids";
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try {
            Set<Long> allUserIds = new HashSet<>();
            for (int i = 0; i < jobsJsonArray.length(); i++) {
                JSONObject jobJsonObje = jobsJsonArray.getJSONObject(i);
                if (!jobJsonObje.has(pendInvtCoCreatorUserIdsJsonObjeKey)) {
                    throw new IllegalStateException("JSON array contains an object that does not have key \"" + pendInvtCoCreatorUserIdsJsonObjeKey + "\".");
                }
                if (!jobJsonObje.has(coCreatorUserIdsJsonObjeKey)) {
                    throw new IllegalStateException("JSON array contains an object that does not have key \"" + coCreatorUserIdsJsonObjeKey + "\".");
                }

                JSONArray jobPendInvtCoCreatorUserIdsJsonArray = jobJsonObje.getJSONArray(pendInvtCoCreatorUserIdsJsonObjeKey);
                JSONArray jobCoCreatorUserIdsJsonArray = jobJsonObje.getJSONArray(coCreatorUserIdsJsonObjeKey);
                JsonUtils.AddUtils.addJsonArrayElementsToSet(jobPendInvtCoCreatorUserIdsJsonArray, allUserIds);
                JsonUtils.AddUtils.addJsonArrayElementsToSet(jobCoCreatorUserIdsJsonArray, allUserIds);
            }

            prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM (SELECT id,email_address FROM " +
                    DbConstants.SQL.Users.TBL_USER + " WHERE id = ANY(?)) AS sq;");
            Object[] sqlColmKeyUserIds = allUserIds.toArray(new Object[0]);
            java.sql.Array userIdsSqlArray = connection.createArrayOf("BIGINT", sqlColmKeyUserIds);
            prepStmt.setArray(1, userIdsSqlArray);
            reslSet = prepStmt.executeQuery();

            Map<Long, JSONObject> userIdUserJsonObjeMap = new HashMap<>();
            while (reslSet.next()) {
                JSONObject userJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                userIdUserJsonObjeMap.put(userJsonObje.getLong("id"), userJsonObje);
            }

            for (int i = 0; i < jobsJsonArray.length(); i++) {
                JSONObject jobJsonObje = jobsJsonArray.getJSONObject(i);
                JSONArray jobPendInvtCoCreatorUserIdsJsonArray = jobJsonObje.getJSONArray(pendInvtCoCreatorUserIdsJsonObjeKey);
                JSONArray jobCoCreatorUserIdsJsonArray = jobJsonObje.getJSONArray(coCreatorUserIdsJsonObjeKey);

                JSONObject newCoCreatorUsersJsonObje = new JSONObject();
                JSONArray newPendInvtCoCreatorUsersJsonArray = new JSONArray();
                JSONArray newCoCreatorUsersJsonArray = new JSONArray();
                JsonUtils.AddUtils.addJsonArrayMapElementsToJsonArray(jobPendInvtCoCreatorUserIdsJsonArray, userIdUserJsonObjeMap, newPendInvtCoCreatorUsersJsonArray);
                JsonUtils.AddUtils.addJsonArrayMapElementsToJsonArray(jobCoCreatorUserIdsJsonArray, userIdUserJsonObjeMap, newCoCreatorUsersJsonArray);
                newCoCreatorUsersJsonObje.put("pending_invite_users", newPendInvtCoCreatorUsersJsonArray);
                newCoCreatorUsersJsonObje.put("accepted_invite_users", newCoCreatorUsersJsonArray);
                jobJsonObje.put("co_creator_users", newCoCreatorUsersJsonObje);
                jobJsonObje.remove("pending_invite_co_creator_user_ids");
                jobJsonObje.remove("co_creator_user_ids");
            }
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        return jobsJsonArray;
    }*/

    /**
     * Finalize a job JSON object.
     */
    private static JSONObject finalizeMessageThreadJsonObject(JSONObject jsonObject) {
        String lastMesgSentAtStrn = jsonObject.getString("last_message_sent_at");
        jsonObject.put("last_message_sent_at", lastMesgSentAtStrn.replace("+00:00", "Z"));
        JsonUtils.FormatUtils.formatKeysToCamelCase(jsonObject);
        return jsonObject;
    }

    /**
     * Finalize a job JSON object.
     */
    private static JSONObject finalizeMessageJsonObject(JSONObject jsonObject) {
        JSONObject sentFromUserJsonObje = new JSONObject();
        if (!jsonObject.isNull("sent_from_user_recruiter_id")) {
            sentFromUserJsonObje.put("id", jsonObject.getLong("sent_from_user_recruiter_id"));
            sentFromUserJsonObje.put("accountType", User.AccountType.RECRUITER.getJsonKeyName());
        } else if (!jsonObject.isNull("sent_from_user_employee_id")) {
            sentFromUserJsonObje.put("id", jsonObject.getLong("sent_from_user_employee_id"));
            sentFromUserJsonObje.put("accountType", User.AccountType.EMPLOYEE.getJsonKeyName());
        } else if (!jsonObject.isNull("sent_from_user_search_firm_id")) {
            sentFromUserJsonObje.put("id", jsonObject.getLong("sent_from_user_search_firm_id"));
            sentFromUserJsonObje.put("accountType", User.AccountType.SEARCH_FIRM.getJsonKeyName());
        }
        jsonObject.put("sentFromUser", sentFromUserJsonObje);
        jsonObject.put("text", jsonObject.getString("message_text"));
        jsonObject.remove("message_text");
        jsonObject.remove("sent_from_user_recruiter_id");
        jsonObject.remove("sent_from_user_employee_id");
        jsonObject.remove("sent_from_user_search_firm_id");
        String sentAtStrn = jsonObject.getString("sent_at");
        jsonObject.put("sent_at", sentAtStrn.replace("+00:00", "Z"));
        if (!jsonObject.isNull("deleted_at")) {
            String deletedAtStrn = jsonObject.getString("deleted_at");
            jsonObject.put("deleted_at", deletedAtStrn.replace("+00:00", "Z"));
        }
        JsonUtils.FormatUtils.formatKeysToCamelCase(jsonObject);
        return jsonObject;
    }

}
