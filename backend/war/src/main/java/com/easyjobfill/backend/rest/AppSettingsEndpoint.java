package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.util.Logger;
import org.json.JSONException;
import org.json.JSONObject;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.Consumes;
import javax.ws.rs.GET;
import javax.ws.rs.PUT;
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
import java.sql.Types;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static com.easyjobfill.backend.rest.ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION;

/**
 * Website settings that the admin can edit from the dashboard, stored as JSON rows in
 * configuration_entities.configurations:
 *   - dashboard_side_menu: extra side menu items (title, link, who sees them)
 *   - candidate_statuses:  the candidate status options (key, label, hidden)
 *
 * Anyone can read them (they only hold menu links and status names); only the admin can change them.
 * If a setting has never been saved, GET returns {"items": null} and the website uses its built-in defaults.
 */
@Path("/app_settings")
public class AppSettingsEndpoint {
    private static final Logger Logger = new Logger(AppSettingsEndpoint.class);

    private static final List<String> ALLOWED_IDS = Arrays.asList("dashboard_side_menu", "candidate_statuses");
    private static final Map<String, String> DESCRIPTIONS = new HashMap<>();
    private static final int MAX_JSON_LENGTH = 100_000;

    static {
        DESCRIPTIONS.put("dashboard_side_menu", "Side menu items edited by the admin in the dashboard.");
        DESCRIPTIONS.put("candidate_statuses", "Candidate status options edited by the admin in the dashboard.");
    }

    @GET
    @Path("/{id}")
    @Produces("application/json")
    public Response getAppSettingRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                         @PathParam("id") String id) {
        if (!ALLOWED_IDS.contains(id)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ClientFatalEndpointsRequestError(
                            ClientFatalEndpointsRequestError.TYPE.RESOURCE_DOES_NOT_EXIST, "Unknown setting.")));
        }
        JSONObject respJsonObje = new JSONObject();
        respJsonObje.put("id", id);
        try (Connection conn = SQLManager.getConnection(true);
             PreparedStatement prepStmt = conn.prepareStatement("SELECT json FROM " +
                     DbConstants.SQL.ConfigurationEntities.TBL_CONFIGURATIONS + " WHERE id = ?")) {
            prepStmt.setString(1, id);
            try (ResultSet reslSet = prepStmt.executeQuery()) {
                if (reslSet.next()) {
                    JSONObject valueJsonObje = new JSONObject(reslSet.getString("json"));
                    respJsonObje.put("items", valueJsonObje.has("items") ? valueJsonObje.get("items") : JSONObject.NULL);
                } else {
                    respJsonObje.put("items", JSONObject.NULL);
                }
            }
        } catch (SQLException | JSONException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                            "Failed to read app setting in getAppSettingRequest(): {}", e.toString())));
        }
        respJsonObje.put("status", "OK");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respJsonObje);
    }

    @PUT
    @Path("/{id}")
    @Consumes("application/json")
    @Produces("application/json")
    public Response updateAppSettingRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                            @PathParam("id") String id, String requestBody) {
        if (!EndpointRequestAuthenticationUtils.isAdminAuthKeyValid(hh)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(ClientFatalEndpointsRequestError.TYPE.UNAUTHORIZED,
                                    "Authorization token invalid.")));
        }
        if (!ALLOWED_IDS.contains(id)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ClientFatalEndpointsRequestError(
                            ClientFatalEndpointsRequestError.TYPE.RESOURCE_DOES_NOT_EXIST, "Unknown setting.")));
        }
        JSONObject valueJsonObje;
        try {
            if (requestBody == null || requestBody.length() > MAX_JSON_LENGTH) {
                throw new JSONException("Body missing or too large.");
            }
            JSONObject reqsJsonObje = new JSONObject(requestBody);
            // Only an "items" list is stored.
            valueJsonObje = new JSONObject();
            valueJsonObje.put("items", reqsJsonObje.getJSONArray("items"));
        } catch (JSONException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ClientFatalEndpointsRequestError(
                            ClientFatalEndpointsRequestError.TYPE.INVALID_PARAMETER,
                            "Request body must be JSON with an \"items\" list.")));
        }

        try (Connection conn = SQLManager.getConnection(true);
             PreparedStatement prepStmt = conn.prepareStatement("INSERT INTO " +
                     DbConstants.SQL.ConfigurationEntities.TBL_CONFIGURATIONS + " (id, description, json) VALUES (?, ?, ?)" +
                     " ON CONFLICT (id) DO UPDATE SET json = EXCLUDED.json")) {
            prepStmt.setString(1, id);
            prepStmt.setString(2, DESCRIPTIONS.get(id));
            prepStmt.setObject(3, valueJsonObje.toString(), Types.OTHER);
            prepStmt.executeUpdate();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                            "Failed to save app setting in updateAppSettingRequest(): {}", e.toString())));
        }
        Logger.info("Admin updated app setting \"" + id + "\".");

        JSONObject respJsonObje = new JSONObject();
        respJsonObje.put("id", id);
        respJsonObje.put("items", valueJsonObje.get("items"));
        respJsonObje.put("status", "OK");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respJsonObje);
    }
}
