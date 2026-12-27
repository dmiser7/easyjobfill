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


    // ---------------------------------------------------------------------------------------------
    // Active subscriptions come straight from Stripe: the database keeps old subscriptions and is not always told
    // when one ends, so it can't be trusted for "who is paying right now".
    // ---------------------------------------------------------------------------------------------

    private static final java.util.Map<String, String> KNOWN_PRICE_PLANS = new java.util.HashMap<>();
    static {
        KNOWN_PRICE_PLANS.put("price_1Upej3LIdxfKdmgTqky42F3C", "starter");
        KNOWN_PRICE_PLANS.put("price_1UpejsLIdxfKdmgTv11rCAw9", "starter");
        KNOWN_PRICE_PLANS.put("price_1QNGkhLIdxfKdmgTCLtLUVdm", "basic");
        KNOWN_PRICE_PLANS.put("price_1PS9GuLIdxfKdmgTcCWqycCs", "basic");
        KNOWN_PRICE_PLANS.put("price_1QNGnPLIdxfKdmgTEWcIIkcO", "semi_pro");
        KNOWN_PRICE_PLANS.put("price_1PS9HBLIdxfKdmgTvIx45tV5", "semi_pro");
        KNOWN_PRICE_PLANS.put("price_1QNGnvLIdxfKdmgT53pUZmLU", "pro");
        KNOWN_PRICE_PLANS.put("price_1PS9HRLIdxfKdmgT8LtbcHqA", "pro");
    }
    private static final java.util.Map<String, String> PRODUCT_NAME_CACHE = new java.util.concurrent.ConcurrentHashMap<>();
    private static volatile java.util.List<String[]> sActiveSubsCache = null;
    private static volatile long sActiveSubsCachedAt = 0;

    /** Plan name from a Stripe price: known price IDs first, then the product's name. */
    private static String planFromPrice(com.stripe.model.Price price) {
        if (price == null) return "other";
        String known = KNOWN_PRICE_PLANS.get(price.getId());
        if (known != null) return known;
        String productName = "";
        try {
            String productId = price.getProduct();
            if (productId != null) {
                productName = PRODUCT_NAME_CACHE.computeIfAbsent(productId, id -> {
                    try {
                        String n = com.stripe.model.Product.retrieve(id).getName();
                        return n == null ? "" : n;
                    } catch (Exception e) {
                        return "";
                    }
                });
            }
        } catch (Exception ignored) {
            // fall through
        }
        String n = productName.toLowerCase(java.util.Locale.ROOT);
        if (n.contains("semi")) return "semi_pro";
        if (n.contains("starter")) return "starter";
        if (n.contains("basic")) return "basic";
        if (n.contains("pro")) return "pro";
        return "other";
    }

    /**
     * Active (and trialing) Stripe subscriptions, as rows of
     * { subscriptionId, customerId, customerEmail (lower case), plan, cancelAtPeriodEnd ("true"/"false") }.
     * Cached for one minute.
     */
    private static java.util.List<String[]> loadActiveStripeSubscriptions() throws com.stripe.exception.StripeException {
        if (sActiveSubsCache != null && System.currentTimeMillis() - sActiveSubsCachedAt < 60_000L) {
            return sActiveSubsCache;
        }
        Stripe.apiKey = com.easyjobfill.backend.base.BackendConstants.SecureData.STRIPE_API_SECRET;
        java.util.List<String[]> rows = new java.util.ArrayList<>();
        for (com.stripe.param.SubscriptionListParams.Status status : new com.stripe.param.SubscriptionListParams.Status[] {
                com.stripe.param.SubscriptionListParams.Status.ACTIVE,
                com.stripe.param.SubscriptionListParams.Status.TRIALING }) {
            com.stripe.param.SubscriptionListParams params = com.stripe.param.SubscriptionListParams.builder()
                    .setStatus(status)
                    .setLimit(100L)
                    .addExpand("data.customer")
                    .build();
            for (com.stripe.model.Subscription sub : com.stripe.model.Subscription.list(params).autoPagingIterable()) {
                String email = "";
                if (sub.getCustomerObject() != null && sub.getCustomerObject().getEmail() != null) {
                    email = sub.getCustomerObject().getEmail().trim().toLowerCase(java.util.Locale.ROOT);
                }
                com.stripe.model.Price price = null;
                if (sub.getItems() != null && sub.getItems().getData() != null && !sub.getItems().getData().isEmpty()) {
                    price = sub.getItems().getData().get(0).getPrice();
                }
                rows.add(new String[] {
                        sub.getId(),
                        sub.getCustomer(),
                        email,
                        planFromPrice(price),
                        String.valueOf(Boolean.TRUE.equals(sub.getCancelAtPeriodEnd()))
                });
            }
        }
        sActiveSubsCache = rows;
        sActiveSubsCachedAt = System.currentTimeMillis();
        return rows;
    }

    /**
     * Which recruiter each active Stripe subscription belongs to: by the subscription ID saved in the database, then
     * the saved Stripe customer ID, then the email address. Returns recruiter ID -> the subscription row.
     */
    private static java.util.Map<Long, String[]> matchSubscriptionsToRecruiters(Connection conn,
            java.util.List<String[]> subs) throws SQLException {
        java.util.Map<String, Long> bySubId = new java.util.HashMap<>();
        java.util.Map<String, Long> byCustomerId = new java.util.HashMap<>();
        try (PreparedStatement prepStmt = conn.prepareStatement(
                "SELECT user_recruiter_id, stripe_subscription_id, stripe_customer_id FROM " +
                DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION);
             ResultSet reslSet = prepStmt.executeQuery()) {
            while (reslSet.next()) {
                long id = reslSet.getLong("user_recruiter_id");
                String subId = reslSet.getString("stripe_subscription_id");
                String custId = reslSet.getString("stripe_customer_id");
                if (subId != null) bySubId.put(subId, id);
                if (custId != null) byCustomerId.put(custId, id);
            }
        }
        java.util.Map<String, Long> byEmail = new java.util.HashMap<>();
        try (PreparedStatement prepStmt = conn.prepareStatement(
                "SELECT id, lower(trim(email_address)) AS email FROM " + DbConstants.SQL.Users.TBL_USER_RECRUITER +
                " WHERE deleted_at IS NULL AND email_address IS NOT NULL");
             ResultSet reslSet = prepStmt.executeQuery()) {
            while (reslSet.next()) {
                byEmail.put(reslSet.getString("email"), reslSet.getLong("id"));
            }
        }
        java.util.Map<Long, String[]> result = new java.util.HashMap<>();
        for (String[] sub : subs) {
            Long id = bySubId.get(sub[0]);
            if (id == null && sub[1] != null) id = byCustomerId.get(sub[1]);
            if (id == null && !sub[2].isEmpty()) id = byEmail.get(sub[2]);
            if (id != null) result.put(id, sub);
        }
        return result;
    }

    private static Response stripeUnavailable(Exception e) {
        Logger.error("Admin: could not load subscriptions from Stripe: " + e);
        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                new CommonResponseBody(new ServerFatalEndpointsRequestError(
                        ServerFatalEndpointsRequestError.TYPE.ACTION_FAILED,
                        "Could not load subscriptions from Stripe: {}", e.getMessage())));
    }

    private static Response unauthorized(HttpServletRequest reqs, HttpHeaders hh) {
        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                        new ClientFatalEndpointsRequestError(ClientFatalEndpointsRequestError.TYPE.UNAUTHORIZED,
                                "Authorization token invalid.")));
    }

    /**
     * The current list of users (deleted accounts left out), loaded fresh for the admin's User Log In page.
     * Each recruiter with an active Stripe subscription has "plan" (starter, basic, semi_pro, pro, other)
     * and "planCanceling" (set to end at the end of the billing period).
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
            for (java.util.Map.Entry<Long, String[]> entry :
                    matchSubscriptionsToRecruiters(conn, loadActiveStripeSubscriptions()).entrySet()) {
                plans.put(entry.getKey(), new String[] { entry.getValue()[3], entry.getValue()[4] });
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
        } catch (com.stripe.exception.StripeException e) {
            return stripeUnavailable(e);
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
     * Active paid subscriptions, from Stripe: in total and per plan. Admin only.
     * "canceling": set to end at the end of the billing period. "notLinkedToAccount": active in Stripe but not
     * matched to a recruiter account (by subscription, Stripe customer or email address).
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
        int unmatched = 0;
        byPlan.put("other", 0);
        try (Connection conn = SQLManager.getConnection(true)) {
            java.util.List<String[]> subs = loadActiveStripeSubscriptions();
            java.util.Map<Long, String[]> matched = matchSubscriptionsToRecruiters(conn, subs);
            java.util.Set<String> matchedSubIds = new java.util.HashSet<>();
            for (String[] sub : matched.values()) matchedSubIds.add(sub[0]);
            for (String[] sub : subs) {
                total++;
                byPlan.put(sub[3], byPlan.optInt(sub[3], 0) + 1);
                if ("true".equals(sub[4])) canceling++;
                if (!matchedSubIds.contains(sub[0])) unmatched++;
            }
        } catch (com.stripe.exception.StripeException e) {
            return stripeUnavailable(e);
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                            "Failed to execute query in getSubscriptionStatsRequest(): {}", e.toString())));
        }
        respJsonObje.put("notLinkedToAccount", unmatched);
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
