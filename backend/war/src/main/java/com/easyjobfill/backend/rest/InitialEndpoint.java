package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.configuration.RegulationConfigurations;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.util.JsonUtils;
import org.json.JSONObject;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.GET;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.QueryParam;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.Response;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.Map;

import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.INVALID_PARAMETER;
import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.UNAUTHORIZED;
import static com.easyjobfill.backend.rest.ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION;

/**
 * The initial endpoint
 * <p><p>
 * This is the starting endpoint for all other endpoints
 */
@Path("/initial")
public class InitialEndpoint {

    /**
     * Query the base data for the client application.
     */
    @GET @Path("/base_data")
    @Produces("application/json")
    public Response getBaseDataRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                       @QueryParam("applicationVersionCode") long applicationVersionCode) {
        if (!EndpointRequestAuthenticationUtils.isClientSessionTokenValid(reqs, hh)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "Session token invalid.")));
        } else if (applicationVersionCode == 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Get base data: Parameter \"applicationVersionCode\" not set.")));
        }

        if (applicationVersionCode < RegulationConfigurations.Internal.State.minimumApplicationVersionCode()) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ClientGeneralEndpointsRequestError(
                            ClientGeneralEndpointsRequestError.TYPE.APPLICATION_VERSION_TOO_OLD,
                            "The application version is too old.")));
        }

        JSONObject respJsonObje = new JSONObject();
        try (Connection conn = SQLManager.getConnection(false)) {
            Map<String, String> confEnttsKeyJsonObjeStrnMap = ConfigurationsEndpoint.executeConfigurationsQuery(conn);
            respJsonObje.put("configurations", JsonUtils.ConvertUtils.convertKeyJsonObjectStringMapToJsonObject(
                    confEnttsKeyJsonObjeStrnMap));
            conn.commit();
        } catch (IllegalArgumentException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER, e.toString())));
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in getBaseDataRequest(): {}", e.toString())));
        }

        respJsonObje.put("timestamp", System.currentTimeMillis());
        /*
        Saved for authentication v2
        if (!DevConstants.DISABLE_AUTHENTICATION) {
            returnJson.put("token", SessionAuthentication.createPostInitialToken(initialTokenData));
        }*/
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respJsonObje);
    }

}
