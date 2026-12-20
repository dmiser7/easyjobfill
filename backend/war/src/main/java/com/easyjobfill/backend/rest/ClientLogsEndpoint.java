package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.base.BackendConstants;
import com.easyjobfill.backend.util.DateUtils;
import com.easyjobfill.backend.util.Logger;
import org.json.JSONObject;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.*;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.Response;
import java.util.List;

import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.INVALID_PARAMETER;
import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.UNAUTHORIZED;

/**
 * The client logs endpoint
 */
@Path("/client_logs")
public class ClientLogsEndpoint {
    private static final Logger Logger = new Logger(ClientLogsEndpoint.class);
    private static final String AUTHORIZATION_KEY = "v5cGDGHOMoXTO1XY5NyxmdtqzE";
    private static long[] LOG_ALLOWED_USER_ID = new long[] { 123456789L, 173719005416138L, 233456780440914L };

    /**
     * The create info log request
     */
    @POST
    @Path("/info/{userId}")
    @Consumes("application/json") @Produces("application/json")
    public Response createInfoLogRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                         @PathParam("userId") long userId,
                                         @QueryParam("dateIso8601") String dateIso8601,
                                         @QueryParam("tag") String tag,
                                         @QueryParam("message") String message) {
        if (!BackendConstants.Features.ENABLE_CLIENT_LOGS) {
            return EndpointsResponseProcessor.createResponseWithEmptyBodyAndStatusOk();
        }

        if (!BackendConstants.Development.DISABLE_AUTHENTICATION) {
            List<String> authHeaderValues = hh.getRequestHeaders().get("Authorization");
            if (authHeaderValues == null || authHeaderValues.size() == 0 || !authHeaderValues.get(0).equals(AUTHORIZATION_KEY)) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(UNAUTHORIZED, "Authorization key invalid.")));
            }
        } else if (userId == 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Create info log request: Parameter \"userId\" not set.")));
        } else if (dateIso8601 == null || dateIso8601.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Create info log request: Parameter \"dateIso8601\" null or empty.")));
        } else if (DateUtils.isDateStringInValidIso8601Format(dateIso8601)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Create info log request: Parameter \"dateIso8601\" not valid ISO-8601 string.")));
        } else if (tag == null || tag.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Create info log request: Parameter \"tag\" null or empty.")));
        } else if (message == null || message.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Create info log request: Parameter \"message\" null or empty.")));
        }

        JSONObject respBodyJsonObje = new JSONObject();
        boolean isUserAllowed = false;
        for (long logAllowedUserId : LOG_ALLOWED_USER_ID) {
            if (logAllowedUserId == userId) {
                isUserAllowed = true;
                break;
            }
        }
        if (true || isUserAllowed) {
            Logger.info(ClientLogsEndpoint.class, dateIso8601, tag + ": " + message + " (IP: " + EndpointsUtils.ResourceUtils.getClientValidIpAddress(reqs, hh) + ")");
            respBodyJsonObje.put("status", "OK");
            respBodyJsonObje.put("message", "Info log posted.");
        } else {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(new ClientGeneralEndpointsRequestError(
                    ClientGeneralEndpointsRequestError.TYPE.NOT_ALLOWED, "This user is not whitelisted to create logs.")));
        }
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respBodyJsonObje);
    }

    /**
     * The create error log request
     */
    @POST
    @Path("/error/{userId}")
    @Consumes("application/json") @Produces("application/json")
    public Response createErrorLogRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                          @PathParam("userId") long userId,
                                          @QueryParam("dateIso8601") String dateIso8601,
                                          @QueryParam("tag") String tag,
                                          @QueryParam("message") String message) {
        if (!BackendConstants.Features.ENABLE_CLIENT_LOGS) {
            return EndpointsResponseProcessor.createResponseWithEmptyBodyAndStatusOk();
        }

        if (!BackendConstants.Development.DISABLE_AUTHENTICATION) {
            List<String> authHeaderValues = hh.getRequestHeaders().get("Authorization");
            if (authHeaderValues == null || authHeaderValues.size() == 0 || !authHeaderValues.get(0).equals(AUTHORIZATION_KEY)) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(UNAUTHORIZED, "Authorization key invalid.")));
            }
        } else if (userId == 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Create error log request: Parameter \"userId\" not set.")));
        } else if (dateIso8601 == null || dateIso8601.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Create error log request: Parameter \"dateIso8601\" null or empty.")));
        } else if (DateUtils.isDateStringInValidIso8601Format(dateIso8601)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Create error log request: Parameter \"dateIso8601\" not valid ISO-8601 string.")));
        } else if (tag == null || tag.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Create error log request: Parameter \"tag\" null or empty.")));
        } else if (message == null || message.equals("")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Create error log request: Parameter \"message\" null or empty.")));
        }

        JSONObject respBodyJsonObje = new JSONObject();
        boolean isUserAllowed = false;
        for (long logAllowedUserId : LOG_ALLOWED_USER_ID) {
            if (logAllowedUserId == userId) {
                isUserAllowed = true;
                break;
            }
        }
        if (isUserAllowed) {
            Logger.error(ClientLogsEndpoint.class, dateIso8601, tag + ": " + message + " (IP: " + EndpointsUtils.ResourceUtils.getClientValidIpAddress(reqs, hh) + ")");
            respBodyJsonObje.put("status", "OK");
            respBodyJsonObje.put("message", "Error log posted.");
        } else {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(new ClientGeneralEndpointsRequestError(
                    ClientGeneralEndpointsRequestError.TYPE.NOT_ALLOWED, "This user is not whitelisted to create logs.")));
        }
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respBodyJsonObje);
    }

}
