package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.model.User;
import com.easyjobfill.backend.util.HttpUtils;
import com.easyjobfill.backend.util.Logger;
import com.easyjobfill.backend.util.SerializeUtils;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.*;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.Response;
import java.io.IOException;
import java.util.HashMap;

import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.INVALID_PARAMETER;
import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.UNAUTHORIZED;
import static com.easyjobfill.backend.rest.ServerFatalEndpointsRequestError.TYPE.ACTION_FAILED;

/**
 * The request proxy endpoint
 */
@Path("/request_proxy")
public class RequestProxyEndpoint {
    private static final Logger LOGGER = new Logger(RequestProxyEndpoint.class);

    /**
     * Make a proxy request request.
     * @param requestBodyStrn The JSON request body. Should include only keys "headers" and "body". Both are optional.
     * @return A Response with a JSON body under key "proxiedResponse" that includes two keys: "code" and "body" for the
     *         external response code and body
     */
    @POST @Path("/{userId}/{userAccountType: (recruiter|employee|search_firm)}")
    @Produces("application/json")
    public Response makeProxyRequestRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                            @PathParam("userId") long userId,
                                            @PathParam("userAccountType") String userAccountTypeStrn,
                                            @QueryParam("httpMethod") String httpMethod,
                                            @QueryParam("url") String url,
                                            String requestBodyStrn) {
        LOGGER.trace("Endpoint: makeProxyRequestRequest");
        User.AccountType senderUserAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, senderUserAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        }
        if (httpMethod == null) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Make proxy request: Parameter \"httpMethod\" null.")));
        } else if (url == null) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Make proxy request: Parameter \"url\" null.")));
        }

        JSONObject requestBodyJsonObje = null;
        if (requestBodyStrn != null && !requestBodyStrn.trim().equals("")) {
            try {
                requestBodyJsonObje = new JSONObject(requestBodyStrn);
            } catch (JSONException e) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Make proxy request: Request body is not a valid JSON object.")));
            }
        }

        httpMethod = httpMethod.trim().toUpperCase();
        HashMap<String, String> headers = null;
        JSONObject body = null;
        if (requestBodyJsonObje != null && requestBodyJsonObje.has("headers") && !requestBodyJsonObje.isNull("headers")) {
            try {
                headers = SerializeUtils.deserialize(requestBodyJsonObje.getJSONObject("headers").toString(), HashMap.class);
            } catch (IOException e) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Make proxy request: Failed to deserialize JSON object \"headers\" in request body JSON object.")));
            }
        }
        if (requestBodyJsonObje != null && requestBodyJsonObje.has("body") && !requestBodyJsonObje.isNull("body")) {
            body = requestBodyJsonObje.getJSONObject("body");
        }

        HttpUtils.RequestResponse requestResponse;
        try {
            switch (httpMethod) {
                case "GET":
                    requestResponse = HttpUtils.makeGetRequest(url, headers);
                    break;
                case "POST":
                    requestResponse = HttpUtils.makePostRequest(url, headers, body);
                    break;
                case "PUT":
                    requestResponse = HttpUtils.makePostRequest(url, headers, body);
                    break;
                default:
                    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                            EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                    new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Make proxy request: Parameter \"httpMethod\" not set.")));
            }
        } catch (IOException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(ACTION_FAILED,
                                    "Failed to make request in #makeProxyRequestRequest(): {}", e.toString())));
        }

        JSONObject rootJsonObje = new JSONObject();
        JSONObject respJsonObje = new JSONObject();
        respJsonObje.put("code", requestResponse.getResponseCode());
        respJsonObje.put("body", new JSONObject(requestResponse.getResponseBody()));
        rootJsonObje.put("proxiedResponse", respJsonObje);
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    /**
     * Make multiple proxied requests request.
     * @param requestBodyStrn The JSON request body. Should be a JSON array under key "proxiedRequests" and each JSON
     *                        object should be in the following format:
     *                            { 'httpMethod': '<httpMethod>', 'url': '<url>, 'headers': '<headers>, 'body': '<body>, }
     * @return A Response with a JSON array under key "proxiedResponses" with JSON objects in the following format:
     *             { 'code': '<code>', 'body': '<body>, }
     */
    @POST @Path("/multiple/{userId}/{userAccountType: (recruiter|employee|search_firm)}")
    @Produces("application/json")
    public Response makeMultipleProxiedRequestsRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                                       @PathParam("userId") long userId,
                                                       @PathParam("userAccountType") String userAccountTypeStrn,
                                                       String requestBodyStrn) {
        LOGGER.trace("Endpoint: makeMultipleProxiedRequestsRequest");
        User.AccountType senderUserAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, senderUserAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        }

        JSONObject requestBodyJsonObje = null;
        if (requestBodyStrn != null && !requestBodyStrn.trim().equals("")) {
            try {
                requestBodyJsonObje = new JSONObject(requestBodyStrn);
            } catch (JSONException e) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Make proxy request: Request body is not a valid JSON object.")));
            }
        }

        if (!requestBodyJsonObje.has("proxiedRequests")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Make proxy request: The request body JSON object does not contain a JSON array with key \"proxiedRequests\".")));
        }

        JSONArray proxiedResponsesJsonArray = new JSONArray();
        JSONArray proxiedRequestsJsonArray = requestBodyJsonObje.getJSONArray("proxiedRequests");
        for (int i = 0; i < proxiedRequestsJsonArray.length(); i++) {
            JSONObject proxiedRequestJsonObje = proxiedRequestsJsonArray.getJSONObject(i);
            String httpMethod = proxiedRequestJsonObje.getString("httpMethod");
            String url = proxiedRequestJsonObje.getString("url");
            JSONObject headersJsonObje = proxiedRequestJsonObje.getJSONObject("headers");
            JSONObject bodyJsonObje = proxiedRequestJsonObje.getJSONObject("body");

            httpMethod = httpMethod.trim().toUpperCase();
            HashMap<String, String> headersMap = null;
            try {
                headersMap = SerializeUtils.deserialize(headersJsonObje.toString(), HashMap.class);
            } catch (IOException e) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Make proxy request: Failed to deserialize JSON object \"headers\" in request body JSON object.")));
            }

            HttpUtils.RequestResponse requestResponse;
            try {
                switch (httpMethod) {
                    case "GET":
                        requestResponse = HttpUtils.makeGetRequest(url, headersMap);
                        break;
                    case "POST":
                        requestResponse = HttpUtils.makePostRequest(url, headersMap, bodyJsonObje);
                        break;
                    case "PUT":
                        requestResponse = HttpUtils.makePostRequest(url, headersMap, bodyJsonObje);
                        break;
                    default:
                        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                                EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                        new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Make proxy request: Parameter \"httpMethod\" not set.")));
                }
            } catch (IOException e) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                                new ServerFatalEndpointsRequestError(ACTION_FAILED,
                                        "Failed to make request in #makeMultipleProxiedRequestsRequest(): {}", e.toString())));
            }

            JSONObject proxiedRespJsonObje = new JSONObject();
            proxiedRespJsonObje.put("code", requestResponse.getResponseCode());
            proxiedRespJsonObje.put("body", new JSONObject(requestResponse.getResponseBody()));
            proxiedResponsesJsonArray.put(proxiedRespJsonObje);
        }

        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("proxiedResponses", proxiedResponsesJsonArray);
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

}
