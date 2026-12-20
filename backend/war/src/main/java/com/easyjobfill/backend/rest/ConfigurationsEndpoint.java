package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.util.JsonUtils;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.GET;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.Response;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.HashMap;
import java.util.Map;

import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.UNAUTHORIZED;
import static com.easyjobfill.backend.rest.ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION;

@Path("/configurations")
public class ConfigurationsEndpoint {

    @GET
    @Produces("application/json")
    public Response getConfigurationsRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh) {
        if (!EndpointRequestAuthenticationUtils.isClientSessionTokenValid(reqs, hh)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "Session token invalid.")));
        }

        try (Connection conn = SQLManager.getConnection(true)) {
            Map<String, String> confEnttsKeyJsonObjeStrnMap = ConfigurationsEndpoint.executeConfigurationsQuery(conn);
            return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(
                    JsonUtils.ConvertUtils.convertKeyJsonObjectStringMapToJsonObject(confEnttsKeyJsonObjeStrnMap));
        } catch (SQLException | IllegalStateException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in #getConfigurationsRequest(): {}",
                                    e.toString())));
        }
    }

    /**
     * Execute the configurations query.
     * @return A map of configuration entity key JSON string pairs.
     */
    @SuppressWarnings("unchecked")
    protected static Map<String, String> executeConfigurationsQuery(Connection connection) throws SQLException {
        Connection usedConn = connection;
        ResultSet reslSet = null;
        if (connection == null) {
            usedConn = SQLManager.getConnection(true);
        }

        Map<String, String> confEntityKeyConfEntityJsonObjectMap = new HashMap<>();
        try (PreparedStatement prepStmt = usedConn.prepareStatement("SELECT id, json FROM " +
                DbConstants.SQL.ConfigurationEntities.TBL_CONFIGURATIONS)) {
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                String jsonStrn = reslSet.getString("json");
                jsonStrn = JsonUtils.removeKeys(new String[] { "_description", "_note\\w*" }, jsonStrn);
                confEntityKeyConfEntityJsonObjectMap.put(reslSet.getString("id"), jsonStrn);
            }

            SQLManager.closeQuietly(prepStmt);
        } finally {
            SQLManager.closeQuietly(reslSet);
            if (connection == null) {
                SQLManager.closeQuietly(usedConn);
            }
        }
        return confEntityKeyConfEntityJsonObjectMap;
    }

    /**
     * Execute the configurations query.
     * @return A JSON array consisting of the configurations
     */
    /* Note that this is for the MongoDb database.
    @SuppressWarnings("unchecked")
    protected static JSONArray executeConfigurationsQuery() {
        MongoCursor<Document> cursor = MongoDbManager.getDatabase().getCollection(
                DbConstants.MONGODB.COLC_CONFIGURATIONS).find().iterator();
        List<Document> dcmnList = org.apache.commons.collections.IteratorUtils.toList(cursor);
        String[] remvKeys = { "_description", "_note\\w*" };
        return new JSONArray(MongoDbUtils.Conversion.documentsToJsonObjeList(dcmnList, remvKeys));
    }*/

}
