package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.model.User;
import com.easyjobfill.backend.util.ArrayUtils;
import com.easyjobfill.backend.util.DevLogger;
import com.easyjobfill.backend.util.JsonUtils;
import com.easyjobfill.backend.util.Logger;
import org.json.JSONArray;
import org.json.JSONObject;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.*;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.Response;
import java.sql.*;

import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.RESOURCE_DOES_NOT_EXIST;
import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.UNAUTHORIZED;
import static com.easyjobfill.backend.rest.ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION;

/**
 * The user favorites endpoint
 */
@Path("/users/favorites")
public class UserFavoritesEndpoint {
    private static final Logger LOGGER = new Logger(UserFavoritesEndpoint.class);

    /**
     * Add a user favorite job request.
     * @return A Response containing a JSON object
     */
    @POST @Path("/jobs/{jobId}/{userId}/{userAccountType: (recruiter|employee|search_firm)}")
    @Consumes("application/json") @Produces("application/json")
    public Response addUserFavoriteJobRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                              @PathParam("jobId") long jobId,
                                              @PathParam("userId") long userId,
                                              @PathParam("userAccountType") String userAccountTypeStrn) {
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        }

        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try (Connection conn = SQLManager.getConnection(false)) {
            JSONObject jobJsonObje = JobsEndpoint.executeGetJobByIdQuery(conn, jobId, true);
            if (jobJsonObje == null) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        new CommonResponseBody(new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                "Job with ID \"{}\" not found.", jobId)));
            }

            JSONObject userJsonObje = executeGetUserFavoritesQuery(conn, userId, userAccountType);
            JSONArray userFavoriteJobIdsJsonArray = userJsonObje.getJSONArray("jobIds");
            if (!JsonUtils.CheckUtils.checkIfJsonArrayContainsValue(userFavoriteJobIdsJsonArray, jobId)) {
                userFavoriteJobIdsJsonArray.put(jobId);
                long[] newUserFavoritesJobIds = JsonUtils.ConvertUtils.convertJsonArrayToLongArray(userFavoriteJobIdsJsonArray);

                String tableNameUsed = null;
                if (userAccountType == User.AccountType.RECRUITER) {
                    tableNameUsed = DbConstants.SQL.Users.TBL_USER_RECRUITER_FAVORITES;
                } else if (userAccountType == User.AccountType.EMPLOYEE) {
                    tableNameUsed = DbConstants.SQL.Users.TBL_USER_EMPLOYEE_FAVORITES;
                } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                    tableNameUsed = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM_FAVORITES;
                }
                prepStmt = conn.prepareStatement("INSERT INTO " + tableNameUsed + " (user_id,favorite_job_ids) VALUES (?,?)" +
                        " ON CONFLICT (user_id) DO UPDATE SET favorite_job_ids = EXCLUDED.favorite_job_ids");
                prepStmt.setLong(1, userId);
                prepStmt.setArray(2, conn.createArrayOf("BIGINT", ArrayUtils.ConvertUtils.convertLongPrimitiveArrayToLongObjectArray(newUserFavoritesJobIds)));
                prepStmt.executeUpdate();
            }

            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute insert query in addUserFavoriteJobRequest(): {}", e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }

        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("status", "OK");
        rootJsonObje.put("message", "Favorite job added.");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    /**
     * Remove a user favorite job request.
     * @return A Response containing a JSON object
     */
    @DELETE @Path("/jobs/{jobId}/{userId}/{userAccountType: (recruiter|employee|search_firm)}")
    @Consumes("application/json") @Produces("application/json")
    public Response removeUserFavoriteJobRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                                 @PathParam("jobId") long jobId,
                                                 @PathParam("userId") long userId,
                                                 @PathParam("userAccountType") String userAccountTypeStrn) {
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        }

        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try (Connection conn = SQLManager.getConnection(false)) {
            JSONObject jobJsonObje = JobsEndpoint.executeGetJobByIdQuery(conn, jobId, true);
            if (jobJsonObje == null) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        new CommonResponseBody(new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                "Job with ID \"{}\" not found.", jobId)));
            }

            JSONObject userJsonObje = executeGetUserFavoritesQuery(conn, userId, userAccountType);
            JSONArray userFavoriteJobIdsJsonArray = userJsonObje.getJSONArray("jobIds");
            if (JsonUtils.CheckUtils.checkIfJsonArrayContainsValue(userFavoriteJobIdsJsonArray, jobId)) {
                JsonUtils.RemoveUtils.removeJSONArrayValue(userFavoriteJobIdsJsonArray, jobId);
                long[] newUserFavoritesJobIds = JsonUtils.ConvertUtils.convertJsonArrayToLongArray(userFavoriteJobIdsJsonArray);

                String tableNameUsed = null;
                if (userAccountType == User.AccountType.RECRUITER) {
                    tableNameUsed = DbConstants.SQL.Users.TBL_USER_RECRUITER_FAVORITES;
                } else if (userAccountType == User.AccountType.EMPLOYEE) {
                    tableNameUsed = DbConstants.SQL.Users.TBL_USER_EMPLOYEE_FAVORITES;
                } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                    tableNameUsed = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM_FAVORITES;
                }
                prepStmt = conn.prepareStatement("INSERT INTO " + tableNameUsed + " (user_id,favorite_job_ids) VALUES (?,?)" +
                        " ON CONFLICT (user_id) DO UPDATE SET favorite_job_ids = EXCLUDED.favorite_job_ids");
                prepStmt.setLong(1, userId);
                prepStmt.setArray(2, conn.createArrayOf("BIGINT", ArrayUtils.ConvertUtils.convertLongPrimitiveArrayToLongObjectArray(newUserFavoritesJobIds)));
                prepStmt.executeUpdate();
            }

            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute insert query in removeUserFavoriteJobRequest(): {}", e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }

        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("status", "OK");
        rootJsonObje.put("message", "Favorite job removed.");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    public static JSONObject executeGetUserFavoritesQuery(Connection conn, long userId, User.AccountType userAccountType) throws SQLException {
        JSONObject userFavoritesJsonObje = new JSONObject();
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try {
            String tableNameUsed = null;
            if (userAccountType == User.AccountType.RECRUITER) {
                tableNameUsed = DbConstants.SQL.Users.TBL_USER_RECRUITER_FAVORITES;
            } else if (userAccountType == User.AccountType.EMPLOYEE) {
                tableNameUsed = DbConstants.SQL.Users.TBL_USER_EMPLOYEE_FAVORITES;
            } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                tableNameUsed = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM_FAVORITES;
            }
            prepStmt = conn.prepareStatement("SELECT favorite_job_ids FROM " + tableNameUsed + " WHERE user_id = ?");
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();

            if (reslSet.next()) {
                Array favoriteJobsArray = reslSet.getArray("favorite_job_ids");
                Long[] favoriteJobIds = (Long[]) favoriteJobsArray.getArray();
                // Need to convert the Long[] to a JSONArray because org.json does not do that automatically.
                userFavoritesJsonObje.put("jobIds", JsonUtils.ConvertUtils.convertLongArrayToJsonArray(favoriteJobIds));
            } else {
                userFavoritesJsonObje.put("jobIds", new JSONArray());
            }

    //            prepStmt = conn.prepareStatement("INSERT INTO " + DbConstants.SQL.Users.TBL_USER_FAVORITES +
    //                    " (user_id,favorite_job_ids) VALUES (?,?)");
    //            prepStmt.setLong(1, userId);
    //            prepStmt.setArray(7, conn.createArrayOf("BIGINT", new Long[] { favrotieJobsArray.getJSONObject("other").getLong("jobId") }));
    //            prepStmt.setLong(8, userId);
    //            prepStmt.executeUpdate();

//            conn.commit();
//            reslSet = prepStmt.executeQuery();
//            while (reslSet.next()) {
//                JSONObject jobJsonObje = new JSONObject(reslSet.getString(1));
//                jobJsonObje = finalizeJobJsonObject(connection, jobJsonObje);
//                jobsJsonArray.put(jobJsonObje);
//            }
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        return userFavoritesJsonObje;
    }

}
