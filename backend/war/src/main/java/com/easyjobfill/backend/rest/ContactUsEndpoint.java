package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.base.BackendConstants;
import com.easyjobfill.backend.util.DevLogger;
import com.easyjobfill.backend.util.EmailUtils;
import com.easyjobfill.backend.util.Logger;
import org.json.JSONException;
import org.json.JSONObject;

import javax.mail.MessagingException;
import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.Response;

import java.util.Arrays;

import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.INVALID_PARAMETER;
import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.UNAUTHORIZED;
import static com.easyjobfill.backend.rest.ServerFatalEndpointsRequestError.TYPE.ACTION_FAILED;

/**
 * The contact us endpoint
 */
@Path("/contact_us")
public class ContactUsEndpoint {
    private static final Logger LOGGER = new Logger(ContactUsEndpoint.class);

    /**
     * Send a support message request.
     * @return A Response containing a JSON object
     */
    @POST @Path("/send_support_message")
    @Produces("application/json")
    public Response sendSupportMessageRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                              String requestBodyStrn) {
        if (!EndpointRequestAuthenticationUtils.isEndpointGeneralSecretKeyValid(reqs, hh)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "Authentication key invalid.")));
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

        if (!requestBodyJsonObje.has("userFullName") || requestBodyJsonObje.isNull("userFullName") || requestBodyJsonObje.getString("userFullName").equals("") ||
                !requestBodyJsonObje.has("userEmailAddress") || requestBodyJsonObje.isNull("userEmailAddress") || requestBodyJsonObje.getString("userEmailAddress").equals("") ||
                !requestBodyJsonObje.has("userMessage") || requestBodyJsonObje.isNull("userMessage") || requestBodyJsonObje.getString("userMessage").equals("")) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(INVALID_PARAMETER, "Send support message request: Request body JSON object invalid.")));
        }

        String userFullName = requestBodyJsonObje.getString("userFullName");
        userFullName = userFullName.substring(0, 1).toUpperCase() + userFullName.substring(1);
        String userEmailAddress = requestBodyJsonObje.getString("userEmailAddress");
        String userMessage = requestBodyJsonObje.getString("userMessage");

        String supportEmailAddress = BackendConstants.SecureData.NotificationsEmail.EMAIL_USER_NAME;
        final boolean[] wasMesgExceptionThrown = { false };
        final String[] mesgExceptionMessage = { null };
        if (userEmailAddress != null && !userEmailAddress.equals("")) {
            String finalUserFullName = userFullName;
            RestApplication.EXECUTOR_SERVICE.submit(new Runnable() {
                public void run() {
                    String subj = "Support Message";
                    String mesg = "New message from " + finalUserFullName + ":";
                    mesg = mesg + "\n\n\n--------------------------------\n\n\n";
                    mesg = mesg + userMessage;
                    mesg = mesg + "\n\n\n--------------------------------\n\n\n";
                    mesg = mesg + "Please reply to this email for support (please make sure to click the Reply All button).";
                    try {
                        DevLogger.log("SENDING EMAIL");
                        EmailUtils.sendEmail(supportEmailAddress, Arrays.asList(new String[] { userEmailAddress }), subj, mesg);
                    } catch (MessagingException e) {
                        LOGGER.error("Failed to send email in ContactUsEndpoint.#sendMessageRequest(): {}", e.toString());
                        wasMesgExceptionThrown[0] = true;
                        mesgExceptionMessage[0] = e.toString();
                    }
                }
            });
        }

        if (wasMesgExceptionThrown[0]) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(ACTION_FAILED,
                                    "Failed to send support email to \"" + supportEmailAddress + "\" and \"" + userEmailAddress + "\": " + mesgExceptionMessage[0])));
        }

        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("status", "OK");
        rootJsonObje.put("message", "Support message sent.");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

}
