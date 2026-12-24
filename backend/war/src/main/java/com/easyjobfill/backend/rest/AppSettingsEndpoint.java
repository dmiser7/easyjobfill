package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.util.Logger;
import org.json.JSONException;
import org.json.JSONObject;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.Consumes;
import javax.ws.rs.GET;
import javax.ws.rs.POST;
import javax.ws.rs.PUT;
import javax.ws.rs.Path;
import javax.ws.rs.PathParam;
import javax.ws.rs.Produces;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.Response;
import org.jboss.resteasy.plugins.providers.multipart.InputPart;
import org.jboss.resteasy.plugins.providers.multipart.MultipartFormDataInput;

import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.UUID;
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
    private static final Logger LOGGER = new Logger(AppSettingsEndpoint.class);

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
        LOGGER.info("Admin updated app setting \"" + id + "\".");

        JSONObject respJsonObje = new JSONObject();
        respJsonObje.put("id", id);
        respJsonObje.put("items", valueJsonObje.get("items"));
        respJsonObje.put("status", "OK");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respJsonObje);
    }

    // ---------------------------------------------------------------------------------------------
    // Files the admin uploads for side menu items (documents and videos), used instead of a link.
    // Saved on disk in EJF_RESOURCES_DIR (default /var/lib/easyjobfill/resources) and served by nginx
    // at /resources/<file name>, so videos stream and can be skipped through.
    // ---------------------------------------------------------------------------------------------

    private static final long MAX_RESOURCE_BYTES = 1024L * 1024L * 1024L; // 1 GB
    private static final List<String> ALLOWED_RESOURCE_EXTENSIONS = Arrays.asList(
            "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "txt", "csv", "rtf",
            "png", "jpg", "jpeg", "gif", "webp",
            "mp4", "mov", "m4v", "webm", "mp3", "m4a", "wav");

    private static java.nio.file.Path getResourcesDir() {
        String dir = System.getenv("EJF_RESOURCES_DIR");
        return Paths.get(dir == null || dir.trim().isEmpty() ? "/var/lib/easyjobfill/resources" : dir.trim());
    }

    @POST
    @Path("/files")
    @Consumes("multipart/form-data")
    @Produces("application/json")
    public Response uploadAppSettingFileRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                                MultipartFormDataInput input) {
        if (!EndpointRequestAuthenticationUtils.isAdminAuthKeyValid(hh)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(ClientFatalEndpointsRequestError.TYPE.UNAUTHORIZED,
                                    "Authorization token invalid.")));
        }
        List<InputPart> parts = input.getFormDataMap().get("file");
        if (parts == null || parts.isEmpty()) {
            return invalidParameter("No file was uploaded.");
        }
        InputPart part = parts.get(0);
        String originalName = FilesEndpoint.getFileNameFromMultivaluedMap(part.getHeaders());
        if (originalName == null || originalName.trim().isEmpty()) {
            originalName = "file";
        }
        originalName = new File(originalName.replace("\\", "/")).getName();
        int dot = originalName.lastIndexOf('.');
        String extension = dot >= 0 ? originalName.substring(dot + 1).toLowerCase(Locale.ROOT) : "";
        if (!ALLOWED_RESOURCE_EXTENSIONS.contains(extension)) {
            return invalidParameter("This file type isn't allowed. Use a document (PDF, Word, Excel, PowerPoint), an image, or a video (MP4, MOV, WebM).");
        }
        String baseName = (dot >= 0 ? originalName.substring(0, dot) : originalName)
                .replaceAll("[^A-Za-z0-9._-]+", "-").replaceAll("-{2,}", "-").replaceAll("^-|-$", "");
        if (baseName.isEmpty()) {
            baseName = "file";
        }
        if (baseName.length() > 60) {
            baseName = baseName.substring(0, 60);
        }
        String storedName = UUID.randomUUID().toString().substring(0, 8) + "-" + baseName + "." + extension;

        java.nio.file.Path dir = getResourcesDir();
        java.nio.file.Path target = dir.resolve(storedName).normalize();
        java.nio.file.Path temp = null;
        long size;
        try {
            Files.createDirectories(dir);
            temp = Files.createTempFile(dir, ".upload-", ".part");
            try (InputStream in = part.getBody(InputStream.class, null)) {
                size = Files.copy(in, temp, StandardCopyOption.REPLACE_EXISTING);
            }
            if (size == 0) {
                Files.deleteIfExists(temp);
                return invalidParameter("The file is empty.");
            }
            if (size > MAX_RESOURCE_BYTES) {
                Files.deleteIfExists(temp);
                return invalidParameter("The file is larger than 1 GB.");
            }
            Files.move(temp, target, StandardCopyOption.ATOMIC_MOVE);
            target.toFile().setReadable(true, false);
        } catch (IOException e) {
            try {
                if (temp != null) Files.deleteIfExists(temp);
            } catch (IOException ignored) {
                // nothing else to do
            }
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ServerFatalEndpointsRequestError(
                            ServerFatalEndpointsRequestError.TYPE.HTTP_REQUEST_DATA_PROCESSING,
                            "Failed to save uploaded resource file: {}", e.toString())));
        }
        LOGGER.info("Admin uploaded resource file \"" + storedName + "\" (" + size + " bytes).");

        JSONObject respJsonObje = new JSONObject();
        respJsonObje.put("url", "/resources/" + storedName);
        respJsonObje.put("fileName", originalName);
        respJsonObje.put("sizeBytes", size);
        respJsonObje.put("status", "OK");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respJsonObje);
    }

    private static Response invalidParameter(String message) {
        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                new CommonResponseBody(new ClientFatalEndpointsRequestError(
                        ClientFatalEndpointsRequestError.TYPE.INVALID_PARAMETER, message)));
    }
}
