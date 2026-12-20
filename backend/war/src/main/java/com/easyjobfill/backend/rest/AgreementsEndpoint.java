package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.base.BackendConstants;
import com.easyjobfill.backend.util.FileUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.GET;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.MediaType;
import java.io.File;
import java.io.InputStream;
import java.util.List;

/**
 * The agreements endpoint
 */
@Path("/agreements")
public class AgreementsEndpoint {
    private static final Logger LOGGER = LoggerFactory.getLogger(AgreementsEndpoint.class);

    /**
     * Get the terms of service agreement.
     */
    @GET @Path("/terms_of_service")
    @Produces({MediaType.TEXT_HTML})
    public InputStream getTermsOfServiceRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh) {
        if (!BackendConstants.Development.DISABLE_AUTHENTICATION) {
            List<String> authHeaderValues = hh.getRequestHeaders().get("Authorization");
            if (authHeaderValues == null || authHeaderValues.size() == 0 || !authHeaderValues.get(0).equals("Bearer " +
                    BackendConstants.SecureData.AGREEMENTS_ENDPOINT_AUTHORIZATION_KEY)) {
                String htmlFile = BackendConstants.PROJECT_REMOTE_SERVER_DATA_APP_PUBLIC_HTML_DIRECTORY + "/unauthorized.html";
                return FileUtils.createFileInputStream(new File(htmlFile));
            }
        }

        String htmlFile = BackendConstants.PROJECT_REMOTE_SERVER_DATA_APP_PUBLIC_HTML_DIRECTORY + "/terms-of-service.html";
        return FileUtils.createFileInputStream(new File(htmlFile));
    }

    /**
     * Get the privacy policy agreement.
     */
    @GET @Path("/privacy_policy")
    @Produces({MediaType.TEXT_HTML})
    public InputStream getPrivacyPolicyRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh) {
        if (!BackendConstants.Development.DISABLE_AUTHENTICATION) {
            List<String> authHeaderValues = hh.getRequestHeaders().get("Authorization");
            if (authHeaderValues == null || authHeaderValues.size() == 0 || !authHeaderValues.get(0).equals("Bearer " +
                    BackendConstants.SecureData.AGREEMENTS_ENDPOINT_AUTHORIZATION_KEY)) {
                String htmlFile = BackendConstants.PROJECT_REMOTE_SERVER_DATA_APP_PUBLIC_HTML_DIRECTORY + "/unauthorized.html";
                return FileUtils.createFileInputStream(new File(htmlFile));
            }
        }

        String htmlFile = BackendConstants.PROJECT_REMOTE_SERVER_DATA_APP_PUBLIC_HTML_DIRECTORY + "/privacy-policy.html";
        return FileUtils.createFileInputStream(new File(htmlFile));
    }

}
