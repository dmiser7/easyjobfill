package com.easyjobfill.backend.authentication;

import com.easyjobfill.backend.configuration.RegulationConfigurations;
import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.model.User;
import com.easyjobfill.backend.util.DateUtils;
import com.easyjobfill.backend.util.Logger;
import com.easyjobfill.backend.util.TimeUnits;
import org.apache.commons.codec.binary.Base64;
import org.json.JSONObject;

import java.sql.*;
import java.util.Date;

public class UserAuthentication extends AuthenticationBase {
    private static final Logger LOGGER = new Logger(UserAuthentication.class);

    /**
     * Create a user authentication token
     * @param userJsonObje The JSON object of the user to create a token for
     * @return A String array where the first element is the final token and the second element is the created at epoch
     */
    public static String[] createToken(JSONObject userJsonObje, User.AccountType userAccountType) {
        long userId = userJsonObje.getLong("id");
        String authKey = null;
        Date crtdAt = null;

        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try (Connection conn = SQLManager.getConnection(false)) {
            String tableName = null;
            if (userAccountType == User.AccountType.ADMIN) {
                tableName = DbConstants.SQL.Authentication.TBL_USER_ADMIN_AUTHENTICATION_KEY;
            } else if (userAccountType == User.AccountType.RECRUITER) {
                tableName = DbConstants.SQL.Authentication.TBL_USER_RECRUITER_AUTHENTICATION_KEY;
            } else if (userAccountType == User.AccountType.EMPLOYEE) {
                tableName = DbConstants.SQL.Authentication.TBL_USER_EMPLOYEE_AUTHENTICATION_KEY;
            } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                tableName = DbConstants.SQL.Authentication.TBL_USER_SEARCH_FIRM_AUTHENTICATION_KEY;
            }
            String userAccountTypeFrmtd = userAccountType.toString().toLowerCase();
            prepStmt = conn.prepareStatement("SELECT authentication_key,created_at FROM " + tableName + " WHERE user_" + userAccountTypeFrmtd + "_id = ?");
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();
            if (reslSet.next()) {
                authKey = reslSet.getString("authentication_key");
                crtdAt = reslSet.getTimestamp("created_at", DateUtils.getUTCCalendar());
            }

            // Keep using the same key until it is about to expire. Making a new key signs the user out everywhere else
            // (other browsers, phones, and admin "log in as" sessions), which caused random "User token invalid" errors.
            // The old rule made a new key after 30 days while tokens stay valid for 60, so any log-in after day 30
            // silently broke every other open session.
            long tokenLifetimeMs = RegulationConfigurations.Internal.Authentication.userTokenLifetimeMs();
            if (tokenLifetimeMs <= 0) {
                tokenLifetimeMs = TimeUnits.ONE_DAY * 30L;
            }
            long renewWhenOlderThanMs = Math.max(tokenLifetimeMs - TimeUnits.ONE_DAY * 2L, tokenLifetimeMs / 2L);
            if (authKey == null || crtdAt == null || System.currentTimeMillis() - crtdAt.getTime() > renewWhenOlderThanMs) {
                authKey = Base64.encodeBase64String(s128BitKeyGenerator.generateKey().getEncoded());
                prepStmt = conn.prepareStatement("INSERT INTO " + tableName +
                        " (user_" + userAccountTypeFrmtd + "_id,authentication_key,created_at) VALUES (?,?,?) ON CONFLICT (user_" + userAccountTypeFrmtd + "_id) DO UPDATE SET" +
                        " authentication_key = EXCLUDED.authentication_key, created_at = EXCLUDED.created_at" +
                        " RETURNING created_at");
                prepStmt.setLong(1, userId);
                prepStmt.setString(2, authKey);
                prepStmt.setTimestamp(3, new Timestamp(System.currentTimeMillis()), DateUtils.getUTCCalendar());
                reslSet = prepStmt.executeQuery();
                reslSet.next();
                crtdAt = reslSet.getTimestamp("created_at", DateUtils.getUTCCalendar());

                LOGGER.trace("New token created for user with ID {}", userId);
            }

            conn.commit();
        } catch (SQLException e) {
            LOGGER.error("Failed to execute query in UserAuthentication#createToken(): {}", e.toString());
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        return new String[] {
                authKey + "." + Base64.encodeBase64String(new JSONObject().put("created_at",
                        crtdAt.getTime()).toString().getBytes()),
                String.valueOf(crtdAt.getTime())
        };
    }

    /**
     * Determine if a user authentication token is valid.
     * @param userId ID of user providing the token
     */
    public static boolean isAuthKeyValid(String token, long userId, User.AccountType userAccountType) {
        String[] tokenSplitArray = token.split("\\.");
        if (tokenSplitArray.length == 2 && tokenSplitArray[0].length() > 0 && tokenSplitArray[1].length() > 0) {
            PreparedStatement prepStmt;
            ResultSet reslSet;
            try (Connection conn = SQLManager.getConnection(false)) {
                String tableName = null;
                if (userAccountType == User.AccountType.RECRUITER) {
                    tableName = DbConstants.SQL.Authentication.TBL_USER_RECRUITER_AUTHENTICATION_KEY;
                } else if (userAccountType == User.AccountType.EMPLOYEE) {
                    tableName = DbConstants.SQL.Authentication.TBL_USER_EMPLOYEE_AUTHENTICATION_KEY;
                } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                    tableName = DbConstants.SQL.Authentication.TBL_USER_SEARCH_FIRM_AUTHENTICATION_KEY;
                }
                String userAccountTypeFrmtd = userAccountType.toString().toLowerCase();
                prepStmt = conn.prepareStatement("SELECT authentication_key,created_at FROM " + tableName + " WHERE user_" + userAccountTypeFrmtd + "_id = ?");
                prepStmt.setLong(1, userId);
                reslSet = prepStmt.executeQuery();
                if (!reslSet.next()) {
                    LOGGER.trace("Token not authenticated: Authentication key does not exist for user with ID {}", userId);
                    return false;
                } else {
                    if (!tokenSplitArray[0].equals(reslSet.getString("authentication_key"))) {
                        LOGGER.trace("Token not authenticated: Does not match authentication key {} for user with ID {}: {}",
                                reslSet.getString("authentication_key"), userId, token);
                        return false;
                    }
                    Date crtdAt = reslSet.getTimestamp("created_at", DateUtils.getUTCCalendar());
                    if (!tokenSplitArray[1].equals(Base64.encodeBase64String(new JSONObject().put("created_at",
                            crtdAt.getTime()).toString().getBytes()))) {
                        LOGGER.trace("Token not authenticated: Does not match base 64 encoded string: {}", token);
                        return false;
                    }
                    if (System.currentTimeMillis() - crtdAt.getTime() >
                            RegulationConfigurations.Internal.Authentication.userTokenLifetimeMs()) {
                        LOGGER.trace("Token not authenticated: Token is too old: {}", token);
                        return false;
                    }
                }
            } catch (SQLException e) {
                LOGGER.error("Failed to execute query in UserAuthentication#isAuthKeyValid(): {}", e.toString());
                return false;
            }
        } else {
            LOGGER.trace("Token not authenticated: Token invalid: {}", token);
            return false;
        }
        return true;
    }

}
