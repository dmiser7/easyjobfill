package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.util.Logger;
import org.json.JSONArray;
import org.json.JSONObject;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.GET;
import javax.ws.rs.Path;
import javax.ws.rs.PathParam;
import javax.ws.rs.Produces;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.Response;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

import static com.easyjobfill.backend.rest.ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION;

/**
 * The admin endpoint
 */
@Path("/admin")
public class AdminEndpoint {
    private static final Logger Logger = new Logger(AdminEndpoint.class);

    /**
     * Search for a user by name.
     * @param searchIndex The partial name of a user
     */
    @GET
    @Path("/users")
    @Produces("application/json")
    public Response getUsersRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                             @PathParam("searchIndex") String searchIndex) {
        Logger.trace("Endpoint: searchUsersByNameRequest");
        if (!EndpointRequestAuthenticationUtils.isAdminAuthKeyValid(hh)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(ClientFatalEndpointsRequestError.TYPE.UNAUTHORIZED,
                                    "Authorization token invalid.")));
        }

        Connection conn;
        try {
            conn = SQLManager.getConnection(false);
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                            "Failed to get connection in getUsersRequest(): {}", e.toString())));
        }

        JSONObject respJsonObje = new JSONObject();
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try {
            prepStmt = conn.prepareStatement(
                    "SELECT row_to_json(sq) FROM (SELECT id,email_address,phone_number,created_at FROM " +
                    DbConstants.SQL.Users.TBL_USER_EMPLOYEE + " ORDER BY created_at DESC) sq;");
            reslSet = prepStmt.executeQuery();
            JSONArray usersJsonArray = new JSONArray();
            while (reslSet.next()) {
                usersJsonArray.put(new JSONObject(reslSet.getString("row_to_json")));
            }
            respJsonObje.put("users", usersJsonArray);
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                            "Failed to execute query in searchUsersByNameRequest(): {}", e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }

        SQLManager.closeQuietly(conn);
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respJsonObje);

//        CommonResponseBody commRespBody = checkIfUserColumnValueExistsHelper("name", searchIndex.trim());
//        if (commRespBody.getEndpointsRequestError() instanceof ServerFatalEndpointsRequestError) {
//            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
//                    EndpointsResponseProcessor
//                            .processServerFatalEndpointsRequestErrorAndGetCommonResponseBody((
//                                    ServerFatalEndpointsRequestError) commRespBody.getEndpointsRequestError()));
//        }
//        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(commRespBody);
    }

}
