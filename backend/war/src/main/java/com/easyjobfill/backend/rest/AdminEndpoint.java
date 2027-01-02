package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.util.Logger;
import org.json.JSONArray;
import org.json.JSONObject;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.DELETE;
import javax.ws.rs.POST;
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
    private static volatile java.util.List<StripeSub> sActiveSubsCache = null;
    private static volatile long sActiveSubsCachedAt = 0;

    /** One Stripe subscription, reduced to what the admin pages and the sync need. */
    static final class StripeSub {
        String id;
        String customerId;
        String email = "";            // lower case
        String plan = "other";        // starter, basic, semi_pro, pro, other
        boolean cancelAtPeriodEnd;
        String frequency = "monthly"; // monthly or yearly
        double amount;                // per billing period, in dollars
        long periodStartSeconds;
        String status;                // active, trialing, past_due
    }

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

    private static java.util.List<StripeSub> listStripeSubscriptions(
            com.stripe.param.SubscriptionListParams.Status... statuses) throws com.stripe.exception.StripeException {
        Stripe.apiKey = com.easyjobfill.backend.base.BackendConstants.SecureData.STRIPE_API_SECRET;
        java.util.List<StripeSub> rows = new java.util.ArrayList<>();
        for (com.stripe.param.SubscriptionListParams.Status status : statuses) {
            com.stripe.param.SubscriptionListParams params = com.stripe.param.SubscriptionListParams.builder()
                    .setStatus(status)
                    .setLimit(100L)
                    .addExpand("data.customer")
                    .build();
            for (com.stripe.model.Subscription sub : com.stripe.model.Subscription.list(params).autoPagingIterable()) {
                StripeSub row = new StripeSub();
                row.id = sub.getId();
                row.customerId = sub.getCustomer();
                if (sub.getCustomerObject() != null && sub.getCustomerObject().getEmail() != null) {
                    row.email = sub.getCustomerObject().getEmail().trim().toLowerCase(java.util.Locale.ROOT);
                }
                com.stripe.model.Price price = null;
                if (sub.getItems() != null && sub.getItems().getData() != null && !sub.getItems().getData().isEmpty()) {
                    price = sub.getItems().getData().get(0).getPrice();
                }
                row.plan = planFromPrice(price);
                if (price != null) {
                    if (price.getRecurring() != null && "year".equals(price.getRecurring().getInterval())) {
                        row.frequency = "yearly";
                    }
                    if (price.getUnitAmount() != null) {
                        row.amount = price.getUnitAmount() / 100.0;
                    }
                }
                row.cancelAtPeriodEnd = Boolean.TRUE.equals(sub.getCancelAtPeriodEnd());
                Long start = sub.getCurrentPeriodStart() != null ? sub.getCurrentPeriodStart() : sub.getStartDate();
                row.periodStartSeconds = start == null ? System.currentTimeMillis() / 1000L : start;
                row.status = sub.getStatus();
                rows.add(row);
            }
        }
        return rows;
    }

    /** Active and trialing Stripe subscriptions (the ones that count as paid). Cached for one minute. */
    private static java.util.List<StripeSub> loadActiveStripeSubscriptions() throws com.stripe.exception.StripeException {
        if (sActiveSubsCache != null && System.currentTimeMillis() - sActiveSubsCachedAt < 60_000L) {
            return sActiveSubsCache;
        }
        java.util.List<StripeSub> rows = listStripeSubscriptions(
                com.stripe.param.SubscriptionListParams.Status.ACTIVE,
                com.stripe.param.SubscriptionListParams.Status.TRIALING);
        sActiveSubsCache = rows;
        sActiveSubsCachedAt = System.currentTimeMillis();
        return rows;
    }

    /**
     * Which recruiter each Stripe subscription belongs to: by the subscription ID saved in the database, then the
     * saved Stripe customer ID, then the email address. Returns recruiter ID -> subscription.
     */
    private static java.util.Map<Long, StripeSub> matchSubscriptionsToRecruiters(Connection conn,
            java.util.List<StripeSub> subs) throws SQLException {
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
        java.util.Map<Long, StripeSub> result = new java.util.HashMap<>();
        for (StripeSub sub : subs) {
            Long id = bySubId.get(sub.id);
            if (id == null && sub.customerId != null) id = byCustomerId.get(sub.customerId);
            if (id == null && !sub.email.isEmpty()) id = byEmail.get(sub.email);
            // An account with two subscriptions keeps the active one.
            if (id != null && (!result.containsKey(id) || !"past_due".equals(sub.status))) {
                result.put(id, sub);
            }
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
            for (java.util.Map.Entry<Long, StripeSub> entry :
                    matchSubscriptionsToRecruiters(conn, loadActiveStripeSubscriptions()).entrySet()) {
                plans.put(entry.getKey(), new String[] {
                        entry.getValue().plan, String.valueOf(entry.getValue().cancelAtPeriodEnd) });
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
            java.util.List<StripeSub> subs = loadActiveStripeSubscriptions();
            java.util.Map<Long, StripeSub> matched = matchSubscriptionsToRecruiters(conn, subs);
            java.util.Set<String> matchedSubIds = new java.util.HashSet<>();
            for (StripeSub sub : matched.values()) matchedSubIds.add(sub.id);
            for (StripeSub sub : subs) {
                total++;
                byPlan.put(sub.plan, byPlan.optInt(sub.plan, 0) + 1);
                if (sub.cancelAtPeriodEnd) canceling++;
                if (!matchedSubIds.contains(sub.id)) unmatched++;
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

    /**
     * Bring the database's recruiter plans in line with Stripe, which is the source of truth. The app decides what a
     * recruiter can use from the database, so a paying customer whose record was out of date was treated as Free.
     *
     * For every recruiter matched to a Stripe subscription (by saved subscription, Stripe customer or email):
     *   - active or trialing: saved as that plan, billing period started at the current period start, renewal
     *     marked off if it is set to cancel at the end of the period, no failed payment
     *   - past due (payment failing): kept, marked as a failed payment (the app treats that as Free until paid)
     * Every other recruiter with a paid plan in the database, but no live Stripe subscription, is set to Free.
     *
     * apply=false (the default) only reports what would change. apply=true saves it.
     */
    @POST
    @Path("/stripe_sync")
    @Produces("application/json")
    public Response syncSubscriptionsFromStripeRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                                       @QueryParam("apply") boolean apply) {
        if (!EndpointRequestAuthenticationUtils.isAdminAuthKeyValid(hh)) {
            return unauthorized(reqs, hh);
        }
        org.json.JSONArray updated = new org.json.JSONArray();
        org.json.JSONArray ended = new org.json.JSONArray();
        org.json.JSONArray unmatched = new org.json.JSONArray();
        org.json.JSONArray skipped = new org.json.JSONArray();
        int unchanged = 0;

        java.util.List<StripeSub> liveSubs;
        try {
            liveSubs = listStripeSubscriptions(
                    com.stripe.param.SubscriptionListParams.Status.ACTIVE,
                    com.stripe.param.SubscriptionListParams.Status.TRIALING,
                    com.stripe.param.SubscriptionListParams.Status.PAST_DUE);
        } catch (com.stripe.exception.StripeException e) {
            return stripeUnavailable(e);
        }

        try (Connection conn = SQLManager.getConnection(false)) {
            try {
                // Recruiter names and emails, for the report.
                java.util.Map<Long, String> recruiterLabels = new java.util.HashMap<>();
                try (PreparedStatement prepStmt = conn.prepareStatement(
                        "SELECT id, coalesce(first_name,'') || ' ' || coalesce(last_name,'') AS name, email_address FROM " +
                        DbConstants.SQL.Users.TBL_USER_RECRUITER + " WHERE deleted_at IS NULL");
                     ResultSet reslSet = prepStmt.executeQuery()) {
                    while (reslSet.next()) {
                        recruiterLabels.put(reslSet.getLong("id"),
                                reslSet.getString("name").trim() + " (" + reslSet.getString("email_address") + ")");
                    }
                }

                // Current database rows.
                java.util.Map<Long, JSONObject> current = new java.util.HashMap<>();
                try (PreparedStatement prepStmt = conn.prepareStatement(
                        "SELECT user_recruiter_id, type::text AS type, payment_frequency::text AS freq, stripe_subscription_id, " +
                        "automatic_renewal_canceled_at IS NOT NULL AS canceling, last_payment_failed_at IS NOT NULL AS failed " +
                        "FROM " + DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION);
                     ResultSet reslSet = prepStmt.executeQuery()) {
                    while (reslSet.next()) {
                        JSONObject row = new JSONObject();
                        row.put("type", reslSet.getString("type"));
                        row.put("freq", reslSet.getString("freq"));
                        row.put("sub", String.valueOf(reslSet.getString("stripe_subscription_id")));
                        row.put("canceling", reslSet.getBoolean("canceling"));
                        row.put("failed", reslSet.getBoolean("failed"));
                        current.put(reslSet.getLong("user_recruiter_id"), row);
                    }
                }

                java.util.Map<Long, StripeSub> matched = matchSubscriptionsToRecruiters(conn, liveSubs);
                java.util.Set<String> matchedSubIds = new java.util.HashSet<>();
                for (StripeSub sub : matched.values()) matchedSubIds.add(sub.id);
                for (StripeSub sub : liveSubs) {
                    if (!matchedSubIds.contains(sub.id) && !"past_due".equals(sub.status)) {
                        JSONObject u = new JSONObject();
                        u.put("email", sub.email);
                        u.put("plan", sub.plan);
                        u.put("stripeSubscriptionId", sub.id);
                        unmatched.put(u);
                    }
                }

                for (java.util.Map.Entry<Long, StripeSub> entry : matched.entrySet()) {
                    long recruiterId = entry.getKey();
                    StripeSub sub = entry.getValue();
                    boolean failing = "past_due".equals(sub.status);
                    JSONObject cur = current.get(recruiterId);
                    String type = sub.plan;
                    if ("other".equals(type)) {
                        if (cur != null && !"free".equals(cur.getString("type"))) {
                            type = cur.getString("type");
                        } else {
                            JSONObject sk = new JSONObject();
                            sk.put("recruiter", recruiterLabels.getOrDefault(recruiterId, String.valueOf(recruiterId)));
                            sk.put("reason", "Stripe plan isn't one of Starter, Basic, Semi-Pro or Pro");
                            skipped.put(sk);
                            continue;
                        }
                    }
                    boolean same = cur != null
                            && type.equals(cur.getString("type"))
                            && sub.frequency.equals(cur.getString("freq"))
                            && sub.id.equals(cur.getString("sub"))
                            && sub.cancelAtPeriodEnd == cur.getBoolean("canceling")
                            && failing == cur.getBoolean("failed");
                    if (same) {
                        unchanged++;
                        // Still refresh the billing period start so the app's period check stays right.
                    }
                    try (PreparedStatement prepStmt = conn.prepareStatement(
                            "INSERT INTO " + DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION +
                            " (user_recruiter_id,type,payment_method,payment_frequency,amount_paid,stripe_customer_id," +
                            "stripe_subscription_id,created_at,automatic_renewal_canceled_at,last_payment_failed_at)" +
                            " VALUES (?, ?::subscription_type, 'credit_card', ?::subscription_payment_frequency, ?, ?, ?," +
                            " to_timestamp(?), CASE WHEN ? THEN now() END, CASE WHEN ? THEN now() END)" +
                            " ON CONFLICT (user_recruiter_id) DO UPDATE SET type = EXCLUDED.type," +
                            " payment_method = EXCLUDED.payment_method, payment_frequency = EXCLUDED.payment_frequency," +
                            " amount_paid = EXCLUDED.amount_paid, stripe_customer_id = EXCLUDED.stripe_customer_id," +
                            " stripe_subscription_id = EXCLUDED.stripe_subscription_id, created_at = EXCLUDED.created_at," +
                            " automatic_renewal_canceled_at = CASE WHEN ? THEN coalesce(" +
                            DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION + ".automatic_renewal_canceled_at, now()) END," +
                            " last_payment_failed_at = CASE WHEN ? THEN coalesce(" +
                            DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION + ".last_payment_failed_at, now()) END")) {
                        prepStmt.setLong(1, recruiterId);
                        prepStmt.setString(2, type);
                        prepStmt.setString(3, sub.frequency);
                        prepStmt.setBigDecimal(4, java.math.BigDecimal.valueOf(sub.amount));
                        prepStmt.setString(5, sub.customerId);
                        prepStmt.setString(6, sub.id);
                        prepStmt.setLong(7, sub.periodStartSeconds);
                        prepStmt.setBoolean(8, sub.cancelAtPeriodEnd);
                        prepStmt.setBoolean(9, failing);
                        prepStmt.setBoolean(10, sub.cancelAtPeriodEnd);
                        prepStmt.setBoolean(11, failing);
                        prepStmt.executeUpdate();
                    }
                    if (!same) {
                        JSONObject u = new JSONObject();
                        u.put("recruiter", recruiterLabels.getOrDefault(recruiterId, String.valueOf(recruiterId)));
                        u.put("before", cur == null ? "no plan saved"
                                : cur.getString("type") + (cur.getBoolean("failed") ? " (payment failed)" : "")
                                  + (cur.getBoolean("canceling") ? " (canceling)" : ""));
                        u.put("after", type + (failing ? " (payment failing in Stripe)" : "")
                                + (sub.cancelAtPeriodEnd ? " (canceling at period end)" : ""));
                        updated.put(u);
                    }
                }

                // Paid in the database, but no live subscription in Stripe: set to Free.
                for (java.util.Map.Entry<Long, JSONObject> entry : current.entrySet()) {
                    long recruiterId = entry.getKey();
                    if (matched.containsKey(recruiterId) || "free".equals(entry.getValue().getString("type"))) {
                        continue;
                    }
                    try (PreparedStatement prepStmt = conn.prepareStatement(
                            "UPDATE " + DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION +
                            " SET type = 'free'::subscription_type," +
                            " automatic_renewal_canceled_at = coalesce(automatic_renewal_canceled_at, now())" +
                            " WHERE user_recruiter_id = ?")) {
                        prepStmt.setLong(1, recruiterId);
                        prepStmt.executeUpdate();
                    }
                    if (recruiterLabels.containsKey(recruiterId)) {
                        JSONObject e = new JSONObject();
                        e.put("recruiter", recruiterLabels.get(recruiterId));
                        e.put("before", entry.getValue().getString("type"));
                        ended.put(e);
                    }
                }

                if (apply) {
                    conn.commit();
                    sActiveSubsCache = null;
                    Logger.info("Admin Stripe sync applied: " + updated.length() + " updated, " + ended.length() +
                            " set to Free, " + unmatched.length() + " not linked.");
                } else {
                    conn.rollback();
                }
            } catch (SQLException | RuntimeException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                            "Failed during the Stripe sync: {}", e.toString())));
        }

        JSONObject respJsonObje = new JSONObject();
        respJsonObje.put("applied", apply);
        respJsonObje.put("activeInStripe", liveSubs.size());
        respJsonObje.put("updated", updated);
        respJsonObje.put("setToFree", ended);
        respJsonObje.put("notLinkedToAccount", unmatched);
        respJsonObje.put("skipped", skipped);
        respJsonObje.put("alreadyCorrect", unchanged);
        respJsonObje.put("status", "OK");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respJsonObje);
    }

    /**
     * Recruiter funnel for the admin: sign-ups (and where they came from), paid plans and first candidate submissions,
     * for the last N days (days=0 means all time).
     *   signups                 recruiters who created an account
     *   signupsBySource         those sign-ups by first source (utm_source / ref / referring site / direct)
     *   signupsFromRecruitersPage  sign-ups whose first page was /recruiters
     *   signupsNowPaid          of those sign-ups, how many have an active Stripe subscription now
     *   signupsWithSubmission   of those sign-ups, how many have submitted at least one candidate
     *   newPaidPlans            Stripe subscriptions started in the period (any status), and how many are still active
     *   firstSubmissions        recruiters whose first-ever candidate submission was in the period
     */
    @GET
    @Path("/recruiter_funnel")
    @Produces("application/json")
    public Response getRecruiterFunnelRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                              @QueryParam("days") int days) {
        if (!EndpointRequestAuthenticationUtils.isAdminAuthKeyValid(hh)) {
            return unauthorized(reqs, hh);
        }
        if (days < 0 || days > 3650) {
            days = 30;
        }
        long sinceMs = days == 0 ? 0L : System.currentTimeMillis() - days * 24L * 60L * 60L * 1000L;
        Timestamp since = new Timestamp(sinceMs);
        JSONObject resp = new JSONObject();
        resp.put("days", days);

        java.util.Set<Long> windowSignups = new java.util.HashSet<>();
        try (Connection conn = SQLManager.getConnection(true)) {
            try (PreparedStatement prepStmt = conn.prepareStatement(
                    "SELECT id FROM " + DbConstants.SQL.Users.TBL_USER_RECRUITER + " WHERE created_at >= ?")) {
                prepStmt.setTimestamp(1, since);
                try (ResultSet reslSet = prepStmt.executeQuery()) {
                    while (reslSet.next()) windowSignups.add(reslSet.getLong("id"));
                }
            }
            resp.put("signups", windowSignups.size());

            // By source. The attribution table may not exist yet (before its migration): then report nothing.
            org.json.JSONArray bySource = new org.json.JSONArray();
            int fromRecruitersPage = 0;
            try (PreparedStatement prepStmt = conn.prepareStatement(
                    "SELECT coalesce(nullif(a.source, ''), 'not recorded') AS source, count(*) AS n, " +
                    "count(*) FILTER (WHERE a.landing_path = '/recruiters') AS from_page " +
                    "FROM " + DbConstants.SQL.Users.TBL_USER_RECRUITER + " u " +
                    "LEFT JOIN users.signup_attribution a ON a.user_id = u.id AND a.account_type = 'recruiter' " +
                    "WHERE u.created_at >= ? GROUP BY 1 ORDER BY 2 DESC LIMIT 15")) {
                prepStmt.setTimestamp(1, since);
                try (ResultSet reslSet = prepStmt.executeQuery()) {
                    while (reslSet.next()) {
                        JSONObject row = new JSONObject();
                        row.put("source", reslSet.getString("source"));
                        row.put("count", reslSet.getInt("n"));
                        bySource.put(row);
                        fromRecruitersPage += reslSet.getInt("from_page");
                    }
                }
            } catch (SQLException e) {
                resp.put("sourceTrackingNote", "Sign-up sources aren't available yet (database update not run).");
            }
            resp.put("signupsBySource", bySource);
            resp.put("signupsFromRecruitersPage", fromRecruitersPage);

            // Submissions.
            int firstSubmissions = 0;
            int signupsWithSubmission = 0;
            try (PreparedStatement prepStmt = conn.prepareStatement(
                    "SELECT submitted_by_user_recruiter_id AS rid, min(created_at) AS first_at " +
                    "FROM candidates.candidate WHERE submitted_by_user_recruiter_id IS NOT NULL GROUP BY 1");
                 ResultSet reslSet = prepStmt.executeQuery()) {
                while (reslSet.next()) {
                    Timestamp firstAt = reslSet.getTimestamp("first_at");
                    if (firstAt != null && !firstAt.before(since)) firstSubmissions++;
                    if (windowSignups.contains(reslSet.getLong("rid"))) signupsWithSubmission++;
                }
            }
            resp.put("firstSubmissions", firstSubmissions);
            resp.put("signupsWithSubmission", signupsWithSubmission);

            // Paid plans, from Stripe.
            try {
                java.util.Map<Long, StripeSub> activeByRecruiter = matchSubscriptionsToRecruiters(conn, loadActiveStripeSubscriptions());
                int signupsNowPaid = 0;
                for (Long id : windowSignups) if (activeByRecruiter.containsKey(id)) signupsNowPaid++;
                resp.put("signupsNowPaid", signupsNowPaid);

                Stripe.apiKey = com.easyjobfill.backend.base.BackendConstants.SecureData.STRIPE_API_SECRET;
                com.stripe.param.SubscriptionListParams.Builder params = com.stripe.param.SubscriptionListParams.builder()
                        .setStatus(com.stripe.param.SubscriptionListParams.Status.ALL)
                        .setLimit(100L);
                if (days > 0) {
                    params.setCreated(com.stripe.param.SubscriptionListParams.Created.builder()
                            .setGte(sinceMs / 1000L).build());
                }
                int newPaid = 0;
                int newPaidStillActive = 0;
                for (com.stripe.model.Subscription sub :
                        com.stripe.model.Subscription.list(params.build()).autoPagingIterable()) {
                    newPaid++;
                    if ("active".equals(sub.getStatus()) || "trialing".equals(sub.getStatus())) newPaidStillActive++;
                }
                resp.put("newPaidPlans", newPaid);
                resp.put("newPaidPlansStillActive", newPaidStillActive);
            } catch (com.stripe.exception.StripeException e) {
                resp.put("stripeError", "Couldn't load paid plans from Stripe: " + e.getMessage());
            }
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    new CommonResponseBody(new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                            "Failed to build the recruiter funnel: {}", e.toString())));
        }
        resp.put("status", "OK");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(resp);
    }
}
