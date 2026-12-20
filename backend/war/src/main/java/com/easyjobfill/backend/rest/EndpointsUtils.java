package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.configuration.ConfigurationsManager;
import com.easyjobfill.backend.configuration.ResourceValidationConfigurations;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.validation.ValidationError;
import com.easyjobfill.backend.util.DevLogger;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.core.HttpHeaders;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.sql.Connection;
import java.sql.SQLException;
import java.util.Collections;
import java.util.List;

/**
 * Endpoints utilities
 */
public class EndpointsUtils {

    /**
     * Endpoints resource utilities
     */
    public static final class ResourceUtils {

        /**
         * Get the client's valid IP address.
         */
        public static String getClientValidIpAddress(HttpServletRequest reqs, HttpHeaders hh) {
            List<String> tokens = hh.getRequestHeaders().get("x-forwarded-for");
            if (tokens != null) {
                return tokens.get(0);
            } else {
                return reqs.getRemoteAddr();
            }
        }

    }

    /**
     * Endpoints resource validation utilities
     */
    public static final class ResourceValidationUtils {

        /**
         * Ensure the necessary configurations are initialized.
         */
        public static CommonResponseBody ensureNecessaryConfigurationsAreInitialized() {
            if (!ConfigurationsManager.didInitializationRun() || !ResourceValidationConfigurations.areInitialized()) {
                try (Connection conn = SQLManager.getConnection(true)) {
                    ConfigurationsManager.initConfigurations(ConfigurationsEndpoint.executeConfigurationsQuery(conn));
                } catch (SQLException e) {
                    return EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION,
                                    "Failed to execute query in " +
                                            "#ensureNecessaryConfigurationsAreInitialized(): {}", e.toString()));
                }
            }
            return new CommonResponseBody();
        }

        /**
         * Create a response message for the validation errors of a resource.
         */
        public static String createResourceValidationErrorsResponseMessage(ENDPOINT_TYPE endpointType,
                List<? extends ValidationError> validationErrors) {
            StringBuilder strnBldr = new StringBuilder(150);
            for (ValidationError valdError : validationErrors) {
                String strn = valdError.toString();
                strn = (strn.charAt(strn.length() - 1) == '.') ? strn.substring(0, strn.length() - 1) : strn;
                strnBldr.append(" ").append(strn).append(";");
            }
            strnBldr.deleteCharAt(0);
            //return endpointType.getLogMessageDisplayString() + ": " + strnBldr.toString();
            return strnBldr.toString();
        }

    }

    /**
     * Endpoints development utilities
     */
    public static final class DevelopmentUtils {

        /**
         * Print the headers of a request.
         */
        public static void printRequestHeaders(HttpServletRequest request) {
            for (Object headerName : Collections.list(request.getHeaderNames())) {
                System.out.println(headerName +": "+request.getHeader(headerName.toString()));
            }
//            MultivaluedMap<String, String> map = hh.getRequestHeaders();
//            if (req != null) {
//                System.out.println("\n======  Request headers for " + req.getRequestURI() + "  ======");
//            } else {
//                System.out.println("\n======  Request headers  ======");
//            }
//            for (Map.Entry<String,List<String>> header : map.entrySet()) {
//                for (Object value : header.getValue()) {
//                    System.out.println(header.getKey() + ": " + value.toString());
//                }
//            }
//            if (req != null) {
//                System.out.println("======  ! Request headers for " + req.getRequestURI() + "  ======");
//            } else {
//                System.out.println("======  ! Request headers  ======");
//            }
        }

        /**
         * Print the request body.
         */
        public static void printRequestBody(HttpServletRequest request) {
            String requestBody = "";
            StringBuilder stringBuilder = new StringBuilder();
            BufferedReader bufferedReader = null;
            try {
                InputStream inputStream = request.getInputStream();
                if (inputStream != null) {
                    bufferedReader = new BufferedReader(new InputStreamReader(inputStream));
                    char[] charBuffer = new char[128];
                    int bytesRead = -1;
                    while ((bytesRead = bufferedReader.read(charBuffer)) > 0) {
                        stringBuilder.append(charBuffer, 0, bytesRead);
                    }
                } else {
                    stringBuilder.append("");
                }
            } catch (IOException ex) {
                DevLogger.log(ex.getMessage());
            } finally {
                if (bufferedReader != null) {
                    try {
                        bufferedReader.close();
                    } catch (IOException ex) {
                        DevLogger.log(ex.getMessage());
                    }
                }
            }
            System.out.println(stringBuilder.toString());
        }

    }

}
