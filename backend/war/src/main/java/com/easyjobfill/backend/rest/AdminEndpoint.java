package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.util.Logger;
import org.json.JSONArray;
import org.json.JSONObject;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.DELETE;
import javax.ws.rs.GET;
import javax.ws.rs.QueryParam;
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
import java.sql.Timestamp;

import com.easyjobfill.backend.util.DateUtils;
import com.stripe.Stripe;

import static com.easyjobfill.backend.rest.ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION;

/**
 * The admin endpoint
 */
@Path("/admin")
public class AdminEndpoint {
    private static final Logger Logger = new Logger(AdminEndpoint.class);

    /**
     * Search for a user by name.
     * @param searchIndex The partial name of a user
     */
    @GET
    @Path("/users")
    @Produces("application/json")
    public Response getUsersRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                             @PathParam("searchIndex") String searchIndex) {
        Logger.trace("Endpoint: searchUsersByNameRequest");
        if (!EndpointRequestAuthenticationUtils.isAdminAuthKeyValid(hh)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(ClientFatalEndpointsRequestError.TYPE.UNAUTHORIZED,
                                    "Authorization token invalid.")));
        }

        Connection conn;
        try {
            conn = SQLManager.getConnection(false);
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                            "Failed to get connection in getUsersRequest(): {}", e.toString())));
        }

        JSONObject respJsonObje = new JSONObject();
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try {
            prepStmt = conn.prepareStatement(
                    "SELECT row_to_json(sq) FROM (SELECT id,email_address,phone_number,created_at FROM " +
                    DbConstants.SQL.Users.TBL_USER_EMPLOYEE + " ORDER BY created_at DESC) sq;");
            reslSet = prepStmt.executeQuery();
            JSONArray usersJsonArray = new JSONArray();
            while (reslSet.next()) {
                usersJsonArray.put(new JSONObject(reslSet.getString("row_to_json")));
            }
            respJsonObje.put("users", usersJsonArray);
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                            "Failed to execute query in searchUsersByNameRequest(): {}", e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }

        SQLManager.closeQuietly(conn);
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respJsonObje);

//        CommonResponseBody commRespBody = checkIfUserColumnValueExistsHelper("name", searchIndex.trim());
//        if (commRespBody.getEndpointsRequestError() instanceof ServerFatalEndpointsRequestError) {
//            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
//                    EndpointsResponseProcessor
//                            .processServerFatalEndpointsRequestErrorAndGetCommonResponseBody((
//                                    ServerFatalEndpointsRequestError) commRespBody.getEndpointsRequestError()));
//        }
//        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(commRespBody);
    }


    /**
     * A paid plan counts as active by the same rule the app uses for the recruiter
     * (UserRecruiterSubscriptionsEndpoint.executeGetUserRecruiterSubscriptionJsonObjectQuery): no failed payment, and
     * either automatic renewal is still on, or it was turned off less than one billing period (30 or 365 days)
     * after the plan started. Ended and failed subscriptions stay in the table, so they must be left out here.
     */
    private static final String ACTIVE_PLAN_CONDITION =
            "(s.last_payment_failed_at IS NULL AND (s.automatic_renewal_canceled_at IS NULL OR " +
            "now() - s.created_at <= CASE s.payment_frequency::text WHEN 'yearly' THEN interval '365 days' " +
            "ELSE interval '30 days' END))";

    private static Response unauthorized(HttpServletRequest reqs, HttpHeaders hh) {
        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                        new ClientFatalEndpointsRequestError(ClientFatalEndpointsRequestError.TYPE.UNAUTHORIZED,
                                "Authorization token invalid.")));
    }

    /**
     * The current list of users (deleted accounts left out), loaded fresh for the admin's User Log In page.
     * Each recruiter with a paid plan has "plan" (starter, basic, semi_pro, pro) and "planCanceling".
     */
    @GET
    @Path("/users_with_plans")
    @Produces("application/json")
    public Response getAllUsersRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh) {
        if (!EndpointRequestAuthenticationUtils.isAdminAuthKeyValid(hh)) {
            return unauthorized(reqs, hh);
        }
        JSONObject allUsers;
        try (Connection conn = SQLManager.getConnection(true)) {
            allUsers = UsersEndpoint.executeGetAllUsersQuery(conn);
            java.util.Map<Long, String[]> plans = new java.util.HashMap<>();
            try (PreparedStatement prepStmt = conn.prepareStatement(
                    "SELECT s.user_recruiter_id, s.type::text AS plan, " +
                    "(s.automatic_renewal_canceled_at IS NOT NULL) AS canceling FROM " +
                    DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION + " s WHERE s.type::text <> 'free' AND " +
                    ACTIVE_PLAN_CONDITION);
                 ResultSet reslSet = prepStmt.executeQuery()) {
                while (reslSet.next()) {
                    plans.put(reslSet.getLong("user_recruiter_id"),
                            new String[] { reslSet.getString("plan"), String.valueOf(reslSet.getBoolean("canceling")) });
                }
            }
            if (allUsers.has("recruiters")) {
                org.json.JSONArray recruiters = allUsers.getJSONArray("recruiters");
                for (int i = 0; i < recruiters.length(); i++) {
                    JSONObject recruiter = recruiters.getJSONObject(i);
                    String[] plan = plans.get(recruiter.optLong("id"));
                    if (plan != null) {
                        recruiter.put("plan", plan[0]);
                        recruiter.put("planCanceling", Boolean.parseBoolean(plan[1]));
                    }
                }
            }
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                            "Failed to execute query in AdminEndpoint.getAllUsersRequest(): {}", e.toString())));
        }
        JSONObject respJsonObje = new JSONObject();
        respJsonObje.put("allApplicationUsers", allUsers);
        respJsonObje.put("status", "OK");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respJsonObje);
    }

    /**
     * Number of recruiters with a paid plan, in total and per plan. Admin only.
     * "Canceling" counts paid users who turned off automatic renewal (still paid until the period ends).
     */
    @GET
    @Path("/subscription_stats")
    @Produces("application/json")
    public Response getSubscriptionStatsRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh) {
        if (!EndpointRequestAuthenticationUtils.isAdminAuthKeyValid(hh)) {
            return unauthorized(reqs, hh);
        }
        JSONObject respJsonObje = new JSONObject();
        JSONObject byPlan = new JSONObject();
        byPlan.put("starter", 0);
        byPlan.put("basic", 0);
        byPlan.put("semi_pro", 0);
        byPlan.put("pro", 0);
        int total = 0;
        int canceling = 0;
        try (Connection conn = SQLManager.getConnection(true);
             PreparedStatement prepStmt = conn.prepareStatement(
                     "SELECT s.type::text AS plan, count(*) AS n, " +
                     "count(*) FILTER (WHERE s.automatic_renewal_canceled_at IS NOT NULL) AS canceling " +
                     "FROM " + DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION + " s " +
                     "JOIN " + DbConstants.SQL.Users.TBL_USER_RECRUITER + " u ON u.id = s.user_recruiter_id " +
                     "WHERE u.deleted_at IS NULL AND s.type::text <> 'free' AND " + ACTIVE_PLAN_CONDITION +
                     " GROUP BY s.type");
             ResultSet reslSet = prepStmt.executeQuery()) {
            while (reslSet.next()) {
                int n = reslSet.getInt("n");
                byPlan.put(reslSet.getString("plan"), n);
                total += n;
                canceling += reslSet.getInt("canceling");
            }
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                            "Failed to execute query in getSubscriptionStatsRequest(): {}", e.toString())));
        }
        respJsonObje.put("totalSubscribed", total);
        respJsonObje.put("canceling", canceling);
        respJsonObje.put("byPlan", byPlan);
        respJsonObje.put("status", "OK");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respJsonObje);
    }

    /**
     * Delete a user account as the admin, without the user's password. Like a user deleting their own account,
     * this marks the account deleted (it can no longer log in and no longer appears in lists); the data is kept.
     * With cancelStripeSubscription=true, a recruiter's paid Stripe subscription is canceled right away so they
     * aren't charged again.
     */
    @DELETE
    @Path("/users/{userId}/{userAccountType: (recruiter|employee|search_firm)}")
    @Produces("application/json")
    public Response deleteUserRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                      @PathParam("userId") long userId,
                                      @PathParam("userAccountType") String userAccountType,
                                      @QueryParam("cancelStripeSubscription") boolean cancelStripeSubscription) {
        if (!EndpointRequestAuthenticationUtils.isAdminAuthKeyValid(hh)) {
            return unauthorized(reqs, hh);
        }
        String table;
        switch (userAccountType) {
            case "recruiter": table = DbConstants.SQL.Users.TBL_USER_RECRUITER; break;
            case "employee": table = DbConstants.SQL.Users.TBL_USER_EMPLOYEE; break;
            default: table = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM; break;
        }

        String stripeSubscriptionId = null;
        boolean stripeCanceled = false;
        String stripeMessage = null;
        try (Connection conn = SQLManager.getConnection(true)) {
            int updated;
            try (PreparedStatement prepStmt = conn.prepareStatement(
                    "UPDATE " + table + " SET deleted_at = ? WHERE id = ? AND deleted_at IS NULL")) {
                prepStmt.setTimestamp(1, new Timestamp(System.currentTimeMillis()), DateUtils.getUTCCalendar());
                prepStmt.setLong(2, userId);
                updated = prepStmt.executeUpdate();
            }
            if (updated == 0) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        new CommonResponseBody(new ClientFatalEndpointsRequestError(
                                ClientFatalEndpointsRequestError.TYPE.RESOURCE_DOES_NOT_EXIST,
                                "That user doesn't exist or was already deleted.")));
            }
            if ("recruiter".equals(userAccountType)) {
                try (PreparedStatement prepStmt = conn.prepareStatement(
                        "SELECT stripe_subscription_id FROM " + DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION +
                        " WHERE user_recruiter_id = ? AND type::text <> 'free'")) {
                    prepStmt.setLong(1, userId);
                    try (ResultSet reslSet = prepStmt.executeQuery()) {
                        if (reslSet.next()) {
                            stripeSubscriptionId = reslSet.getString("stripe_subscription_id");
                        }
                    }
                }
            }
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                            "Failed to execute query in AdminEndpoint.deleteUserRequest(): {}", e.toString())));
        }

        if (cancelStripeSubscription && stripeSubscriptionId != null && !stripeSubscriptionId.isEmpty()) {
            try {
                Stripe.apiKey = com.easyjobfill.backend.base.BackendConstants.SecureData.STRIPE_API_SECRET;
                com.stripe.model.Subscription subscription = com.stripe.model.Subscription.retrieve(stripeSubscriptionId);
                if (!"canceled".equals(subscription.getStatus())) {
                    subscription.cancel();
                }
                stripeCanceled = true;
                stripeMessage = "Their Stripe subscription was canceled.";
            } catch (Exception e) {
                Logger.error("Admin delete: could not cancel Stripe subscription " + stripeSubscriptionId + ": " + e);
                stripeMessage = "The account was deleted, but the Stripe subscription could not be canceled. Please cancel it in Stripe.";
            }
        } else if (stripeSubscriptionId != null && !stripeSubscriptionId.isEmpty()) {
            stripeMessage = "Their Stripe subscription was not canceled.";
        }
        Logger.info("Admin deleted " + userAccountType + " user " + userId + (stripeCanceled ? " (Stripe subscription canceled)" : ""));

        JSONObject respJsonObje = new JSONObject();
        respJsonObje.put("status", "OK");
        respJsonObje.put("hadPaidSubscription", stripeSubscriptionId != null && !stripeSubscriptionId.isEmpty());
        respJsonObje.put("stripeSubscriptionCanceled", stripeCanceled);
        if (stripeMessage != null) {
            respJsonObje.put("stripeMessage", stripeMessage);
        }
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respJsonObje);
    }
}
