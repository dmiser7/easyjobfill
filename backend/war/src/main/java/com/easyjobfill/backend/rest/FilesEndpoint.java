package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.model.User;
import com.easyjobfill.backend.util.Logger;
import org.apache.commons.io.IOUtils;
import org.jboss.resteasy.plugins.providers.multipart.InputPart;
import org.jboss.resteasy.plugins.providers.multipart.MultipartFormDataInput;
import org.json.JSONObject;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.*;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.MultivaluedMap;
import javax.ws.rs.core.Response;
import java.io.*;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Map;

import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.INVALID_PARAMETER;
import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.UNAUTHORIZED;
import static com.easyjobfill.backend.rest.ClientGeneralEndpointsRequestError.TYPE.INVALID_PARAMETERS;

/**
 * The files endpoint
 */
@Path("/files")
public class FilesEndpoint {
    private static final Logger LOGGER = new Logger(FilesEndpoint.class);

    /**
     * Get a file request.
     */
    @GET
    @Path("/{fileId}")
    @Consumes("application/json") @Produces("application/octet-stream")
    public Response getFileUnverifiedRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                            @PathParam("fileId") long fileId) {
        LOGGER.trace("Endpoint: getFileRawRequest");
        if (fileId == 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Get file request: Parameter \"fileId\" not set.")));
        }

        Connection conn = null;
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        byte[] fileBytes = null;
        try {
            conn = SQLManager.getConnection(false);
            prepStmt = conn.prepareStatement("SELECT name, pdf_file FROM " + DbConstants.SQL.Files.TBL_FILE_PDF + " WHERE id = ?");
            prepStmt.setLong(1, fileId);
            reslSet = prepStmt.executeQuery();
            if (reslSet.next()) {
                fileBytes = reslSet.getBytes(2);
                InputStream targetStream = new ByteArrayInputStream(fileBytes);
                String fileBaseName = reslSet.getString(1);
                return EndpointsResponseProcessor.createResponseWithFileAndStatusOk(targetStream, fileBaseName);
            } else {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        new CommonResponseBody(new ClientGeneralEndpointsRequestError(INVALID_PARAMETERS,
                                "File with ID \"" + fileId + "\" not found.")));
            }
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION,
                                    "Failed to execute query in getFileUnverifiedRequest(): " + e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
            SQLManager.closeQuietly(conn);
        }
    }


    /**
     * Get a file request.
     */
    @GET
    @Path("/{userId}/{userAccountType: (recruiter|employee|search_firm)}/{fileAccessCode}")
    @Consumes("application/json") @Produces("application/octet-stream")
    public Response getFileRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                   @PathParam("userId") long userId,
                                   @PathParam("userAccountType") String userAccountTypeStrn,
                                   @PathParam("fileAccessCode") String fileAccessCode) {
        LOGGER.trace("Endpoint: getFileRawRequest");
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        } else if (fileAccessCode == null || !fileAccessCode.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Get file request: Parameter \"fileAccessCode\" null or empty or invalid.")));
        }

        Connection conn;
        try {
            conn = SQLManager.getConnection(false);
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION,
                                    "Failed to get SQL connection in getFileRequest(): {}", e.toString())));
        }

        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        byte[] fileBytes = null;
        try {
            prepStmt = conn.prepareStatement("SELECT id FROM " + DbConstants.SQL.Users.TBL_USER_RECRUITER + " WHERE id = ?");
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();
            if (!reslSet.next()) {
                prepStmt = conn.prepareStatement("SELECT id FROM " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE + " WHERE id = ?");
                prepStmt.setLong(1, userId);
                reslSet = prepStmt.executeQuery();
                if (!reslSet.next()) {
                    conn.commit();
                    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                            new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.NOT_FOUND,
                                    "User with ID {} does not exist.", userId)));
                }
            }

            prepStmt = conn.prepareStatement("SELECT name, pdf_file FROM " + DbConstants.SQL.Files.TBL_FILE_PDF + " LIMIT 1");
            reslSet = prepStmt.executeQuery();
            if (reslSet.next()) {
                fileBytes = reslSet.getBytes(2);
                InputStream targetStream = new ByteArrayInputStream(fileBytes);
                String fileBaseName = reslSet.getString(1);
                return EndpointsResponseProcessor.createResponseWithFileAndStatusOk(targetStream, fileBaseName);
            } else {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        new CommonResponseBody(new ClientGeneralEndpointsRequestError(INVALID_PARAMETERS,
                                "file with access code \"" + fileAccessCode + "\" not found.")));
            }
        } catch (SQLException e) {
            SQLManager.closeQuietly(conn);
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION,
                                    "Failed to execute query in getFileRequest(): {}", e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
    }

    /**
     * Get a file Base64 request.
     */
    /*@GET
    @Path("/{userId}/base64/{fileType}/{fileAccessCode}")
    @Consumes("application/json") @Produces("application/json")
    public Response getFileBase64Request(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                         @PathParam("userId") long userId,
                                         @PathParam("fileType") String fileType,
                                         @PathParam("fileAccessCode") String fileAccessCode) {
        LOGGER.trace("Endpoint: getFileBase64Request");
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        } else if (fileType == null || !fileType.equals("pdf")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Get file request: Parameter \"fileType\" null or empty.")));
        }

        Connection conn;
        try {
            conn = SQLManager.getConnection(false);
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION,
                                    "Failed to get SQL connection in getFileBase64Request(): {}", e.toString())));
        }

        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        byte[] fileBytes = null;
        try {
            if (!UsersEndpoint.checkIfAUserExistsById(conn, userId)) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.NOT_FOUND,
                                "User with ID " + userId + " does not exist.")));
            }

            prepStmt = conn.prepareStatement("SELECT pdf_file FROM " + DbConstants.SQL.Files.TBL_FILE_PDF + " LIMIT 1");
            //prepStmt.setString(1, fileType + "-file." + fileType);
            reslSet = prepStmt.executeQuery();
            if (reslSet.next()) {
                fileBytes = reslSet.getBytes(1);

                String base64Strn = Base64.encodeBase64String(fileBytes);

                JSONObject fileJsonObje = new JSONObject();
                JSONArray filesJsonArray = new JSONArray();
                JSONObject rootJsonObje = new JSONObject();
                fileJsonObje.put("base64", base64Strn);
                filesJsonArray.put(fileJsonObje);
                rootJsonObje.put("files", filesJsonArray);
                return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
            } else {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        new CommonResponseBody(new ClientGeneralEndpointsRequestError(INVALID_PARAMETERS,
                                fileType.toUpperCase() + "file with access code \"" + fileAccessCode + "\" not found.")));
            }
        } catch (SQLException e) {
            SQLManager.closeQuietly(conn);
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION,
                                    "Failed to execute query in getFileBase64Request(): {}", e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
    }*/

	@POST
	@Path("/{userId}")
	@Consumes("multipart/form-data")
	public Response uploadFileRequest(MultipartFormDataInput input) {
		Map<String, List<InputPart>> uploadFormKeyValueMap = input.getFormDataMap();
		List<InputPart> fileInputParts = uploadFormKeyValueMap.get("file");
		String fileName;
		for (InputPart fileInputPart : fileInputParts) {
		    try {
				MultivaluedMap<String, String> headersMap = fileInputPart.getHeaders();
				fileName = getFileNameFromMultivaluedMap(headersMap);
				InputStream fileInputStream = fileInputPart.getBody(InputStream.class,null);
				byte [] fileBytes = IOUtils.toByteArray(fileInputStream);
		    } catch (IOException e) {
			    e.printStackTrace();
		    }
		}
        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("status", "OK");
        rootJsonObje.put("message", "File uploaded.");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
	}

	public static String getFileNameFromMultivaluedMap(MultivaluedMap<String, String> inputPartHeadersMap) {
		String[] contentDispositionVariablesAndValues = inputPartHeadersMap.getFirst("Content-Disposition").split(";");
		for (String filename : contentDispositionVariablesAndValues) {
			if ((filename.trim().startsWith("filename"))) {
				String[] name = filename.split("=");
				return name[1].trim().replaceAll("\"", "");
			}
		}
		return null;
	}

	public static void writeFile(byte[] content, String filename) throws IOException {
		File file = new File(filename);

		if (!file.exists()) {
			file.createNewFile();
		}

		FileOutputStream fileOutputStream = new FileOutputStream(file);
		fileOutputStream.write(content);
		fileOutputStream.flush();
		fileOutputStream.close();
	}

}
