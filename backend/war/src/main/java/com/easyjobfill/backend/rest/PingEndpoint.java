package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.base.BackendConstants;
import org.json.JSONObject;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.GET;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.Response;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;

/**
 * The ping endpoint
 */
@Path("/ping")
public class PingEndpoint {

    /**
     * Check if server is alive request
     */
    @GET
    @Path("/check_if_server_is_alive")
    @Produces("application/json")
    public Response checkIfServerIsAliveRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh) {
        // Important note: Changing the response body will cause cron scripts on the server to fail, as they rely on
        //                 the format of the response body. If changing the response body, be sure to change the
        //                 relative code in the scripts in the "remote-server-data" directory that use response body
        //                 of this request.

        //DevLogger.log("EndpointsUtils.ResourceUtils.getClientValidIpAddress(reqs, hh)",
        //        EndpointsUtils.ResourceUtils.getClientValidIpAddress(reqs, hh));
        /*
            We do a database query to make sure the server can still access the database. If it cannot, it may be due to
            a connection leak, causing a connection timeout. If that happens, the whole request will likely fail.
         */
        PreparedStatement prepStmt = null;
        try (Connection conn = SQLManager.getConnection(true)) {
            prepStmt = conn.prepareStatement("SELECT id FROM " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE + " LIMIT 1");
            prepStmt.executeQuery();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION,
                            "Failed to execute query in checkIfServerIsAliveRequest(): {}", e.toString())));
        } finally {
            SQLManager.closeQuietly(prepStmt);
        }

        JSONObject respJsonObje = new JSONObject();
        respJsonObje.put("message", "Server and database are alive.");
        respJsonObje.put("server", BackendConstants.CONNECTED_SERVER);
        respJsonObje.put("status", "OK");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respJsonObje);
    }

    /**
     * Check if server is alive without the database request
     */
    @GET
    @Path("/check_if_server_is_alive_no_database")
    @Produces("application/json")
    public Response checkIfServerIsAliveNoDatabaseRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh) {
        JSONObject respJsonObje = new JSONObject();
        respJsonObje.put("message", "Server is alive (no database check).");
        respJsonObje.put("server", BackendConstants.CONNECTED_SERVER);
        respJsonObje.put("status", "OK");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respJsonObje);
    }

}
