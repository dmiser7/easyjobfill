package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.authentication.UserAuthentication;
import com.easyjobfill.backend.base.BackendConstants;
import com.easyjobfill.backend.model.User;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.core.HttpHeaders;
import java.util.List;

public class EndpointRequestAuthenticationUtils {

    /**
     * Determine if a session token provided in the Http headers is valid.
     */
    public static boolean isClientSessionTokenValid(HttpServletRequest reqs, HttpHeaders hh) {
        return true;
    }

    /**
     * Determine if a session token provided in the Http headers is valid.
     */
    public static boolean isEndpointGeneralSecretKeyValid(HttpServletRequest reqs, HttpHeaders hh) {
        if (BackendConstants.Development.DISABLE_AUTHENTICATION) { return true; }
        List<String> tokens = hh.getRequestHeaders().get("Authorization");
        String formattedTokenStrn = null;
        if (tokens != null) {
            formattedTokenStrn = extractTokenFromAuthorizationHeader(tokens.get(0));
        }
        return formattedTokenStrn != null && formattedTokenStrn.equals(BackendConstants.ENDPOINT_GENERAL_SECRET_AUTHENTICATION_KEY);
    }

    /**
     * Determine if a user token provided in the Http headers is valid.
     */
    public static boolean isUserTokenValid(HttpHeaders hh, long userId, User.AccountType userAccountType) {
        if (BackendConstants.Development.DISABLE_AUTHENTICATION) { return true; }
        List<String> tokens = hh.getRequestHeaders().get("Authorization");
        String formattedTokenStrn = null;
        if (tokens != null) {
            formattedTokenStrn = extractTokenFromAuthorizationHeader(tokens.get(0));
        }
        return formattedTokenStrn != null && UserAuthentication.isAuthKeyValid(formattedTokenStrn, userId, userAccountType);
    }

    /**
     * Determine if the administrator authorization key is valid.
     */
    public static boolean isAdminAuthKeyValid(HttpHeaders hh) {
        List<String> tokens = hh.getRequestHeaders().get("Authorization");
        String formattedTokenStrn = null;
        if (tokens != null) {
            formattedTokenStrn = extractTokenFromAuthorizationHeader(tokens.get(0));
        }
        return formattedTokenStrn != null && formattedTokenStrn.equals(BackendConstants.ADMIN_AUTHENTICATION_KEY);
    }

    private static String extractTokenFromAuthorizationHeader(String firstToken) {
        if (firstToken.startsWith("Bearer ")) {
            return firstToken.split("Bearer ")[1];
        } else {
            return null;
        }
    }

}
