package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.base.BackendConstants;
import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.model.User;
import com.easyjobfill.backend.util.*;
import org.json.JSONObject;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.*;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;
import java.sql.*;
import java.util.Date;
import java.util.List;

import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.INVALID_PARAMETER;
import static com.easyjobfill.backend.rest.ServerFatalEndpointsRequestError.TYPE.ACTION_FAILED;
import static com.easyjobfill.backend.rest.ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION;

import com.stripe.Stripe;
import com.stripe.model.Subscription;
import com.stripe.model.checkout.Session;
import com.stripe.exception.StripeException;
import com.stripe.param.SubscriptionUpdateParams;
import com.stripe.param.checkout.SessionCreateParams;

/**
 * The user recruiter subscriptions endpoint
 */
@Path("/user_recruiter_subscriptions")
public class UserRecruiterSubscriptionsEndpoint {
  private static final Logger LOGGER = new Logger(UserRecruiterSubscriptionsEndpoint.class);

  public static class CheckoutSessionRequest {
    public String stripePriceId;
    public String subscriptionTypeName;
    public String paymentFrequency;
  }

  public static class ManageSubscriptionRequest {
    public String action; // "cancel_renewal", "resume_renewal", "change_product"
  }

  /**
   * Creates a Stripe Checkout Session for a user to subscribe to a plan.
   *
   * @param reqs    The HTTP request context.
   * @param hh      The HTTP headers.
   * @param userId  The ID of the user making the request.
   * @param request The checkout session request payload.
   * @return A JSON response containing the Stripe Checkout Session URL or an
   *         error message.
   */
  @POST
  @Path("/create/{userId}")
  @Consumes(MediaType.APPLICATION_JSON)
  @Produces(MediaType.APPLICATION_JSON)
  public Response createCheckoutSession(
      @Context HttpServletRequest reqs,
      @Context HttpHeaders hh,
      @PathParam("userId") long userId,
      CheckoutSessionRequest request) {
    LOGGER.trace("Endpoint: createCheckoutSession");

    if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, User.AccountType.RECRUITER)) {
      return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
          EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(
              reqs, hh,
              new ClientFatalEndpointsRequestError(
                  ClientFatalEndpointsRequestError.TYPE.UNAUTHORIZED,
                  "User token invalid.")));
    }

    if (request == null || request.subscriptionTypeName == null || request.paymentFrequency == null) {
      return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
          new CommonResponseBody(
              new ClientFatalEndpointsRequestError(
                  ClientFatalEndpointsRequestError.TYPE.INVALID_PARAMETER,
                  "subscriptionTypeName and paymentFrequency parameters are required.")));
    }

    String subsTypeNameFrmtd = request.subscriptionTypeName == null ? "" : request.subscriptionTypeName.trim().toLowerCase();
    String subscriptionTypePaymentFrequency = request.paymentFrequency == null ? "" : request.paymentFrequency.trim().toLowerCase();

    // Decide the Stripe price on the server from the plan and billing period, so the price
    // charged always matches the plan that gets recorded (never trust a price sent by the browser).
    String stripePriceId = getStripePriceIdForProduct(subsTypeNameFrmtd
        + ("yearly".equals(subscriptionTypePaymentFrequency) ? "_annually" : "_monthly"));
    if (stripePriceId == null || stripePriceId.isEmpty()
        || !("monthly".equals(subscriptionTypePaymentFrequency) || "yearly".equals(subscriptionTypePaymentFrequency))) {
      return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
          new CommonResponseBody(
              new ClientFatalEndpointsRequestError(ClientFatalEndpointsRequestError.TYPE.INVALID_PARAMETER,
                  "Unknown or unavailable plan.")));
    }

    JSONObject userJsonObject;
    try (Connection conn = SQLManager.getConnection(false)) {
      userJsonObject = UsersEndpoint.executeGetUserByIdQuery(conn, userId, User.AccountType.RECRUITER,
          new String[] { "id" });
      if (userJsonObject == null) {
        conn.commit();
        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
            new CommonResponseBody(
                new ClientFatalEndpointsRequestError(
                    ClientFatalEndpointsRequestError.TYPE.RESOURCE_DOES_NOT_EXIST,
                    "User with ID \"" + userId + "\" not found.")));
      }
      conn.commit();
    } catch (SQLException e) {
      return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
          EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
              new ServerFatalEndpointsRequestError(
                  ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION,
                  "Failed to execute query in createCheckoutSession(): " + e.toString())));
    }

    Stripe.apiKey = BackendConstants.SecureData.STRIPE_API_SECRET;

    try {
      String successUrl = "https://easyjobfill.com/dashboard/payments/confirmation?user_id=" +
          userJsonObject.getLong("id") +
          "&subscription_type=" + subsTypeNameFrmtd +
          "&payment_frequency=" + subscriptionTypePaymentFrequency +
          "&success=true";

      String cancelUrl = "https://easyjobfill.com/dashboard/payments/confirmation?success=false";

      SessionCreateParams params = SessionCreateParams.builder()
          .setSuccessUrl(successUrl)
          .setCancelUrl(cancelUrl)
          .addLineItem(
              SessionCreateParams.LineItem.builder()
                  .setPrice(stripePriceId)
                  .setQuantity(1L)
                  .build())
          .setMode(SessionCreateParams.Mode.SUBSCRIPTION)
          .setAllowPromotionCodes(true)
          .build();

      Session session = Session.create(params);

      if (session.getUrl() == null) {
        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
            EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                new ServerFatalEndpointsRequestError(
                    ServerFatalEndpointsRequestError.TYPE.ACTION_FAILED,
                    "Failed to create Stripe Checkout Session URL.")));
      }

      JSONObject responseJson = new JSONObject();
      responseJson.put("url", session.getUrl());

      return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(responseJson);

    } catch (StripeException e) {
      LOGGER.error("Error creating Stripe Checkout Session:", e);
      return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
          EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
              new ServerFatalEndpointsRequestError(
                  ServerFatalEndpointsRequestError.TYPE.ACTION_FAILED,
                  "Failed to create Stripe Checkout Session: " + e.toString())));
    }
  }

  /**
   * Get a user subscription request.
   */
  @GET
  @Path("/get/{userId}")
  @Produces("application/json")
  public Response getUserSubscriptionRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
      @PathParam("userId") long userId) {
    LOGGER.trace("Endpoint: getUserSubscriptionRequest");
    if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, User.AccountType.RECRUITER)) {
      return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
          EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
              new ClientFatalEndpointsRequestError(ClientFatalEndpointsRequestError.TYPE.UNAUTHORIZED,
                  "User token invalid.")));
    }

    JSONObject subscriptionJsonObje;
    try (Connection conn = SQLManager.getConnection(true)) {
      JSONObject userJsonObje = UsersEndpoint.executeGetUserByIdQuery(conn, userId, User.AccountType.RECRUITER,
          new String[] { "id" });
      if (userJsonObje == null) {
        conn.commit();
        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
            new CommonResponseBody(
                new ClientFatalEndpointsRequestError(ClientFatalEndpointsRequestError.TYPE.RESOURCE_DOES_NOT_EXIST,
                    "User with ID \"{}\" not found.", userId)));
      }

      subscriptionJsonObje = UserRecruiterSubscriptionsEndpoint.executeGetUserRecruiterSubscriptionJsonObjectQuery(conn,
          userId);
    } catch (SQLException e) {
      return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
          EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
              new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                  "Failed to execute query in getUserSubscriptionRequest(): {}", e.toString())));
    }

    JSONObject rootJsonObje = new JSONObject();
    rootJsonObje.put("subscription", subscriptionJsonObje);
    return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
  }

  /**
   * Manage a user's subscription by performing actions like canceling/resuming
   * automatic renewal or changing the subscription product.
   * Returns a Stripe Customer Portal URL after performing the action.
   * 
   * @param userId  The ID of the user
   * @param request The subscription management request
   */
  @POST
  @Path("/{userId}")
  @Consumes(MediaType.APPLICATION_JSON)
  @Produces(MediaType.APPLICATION_JSON)
  public Response manageUserSubscription(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
      @PathParam("userId") long userId, ManageSubscriptionRequest request) {
    LOGGER.trace("Endpoint: manageUserSubscription");
    if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, User.AccountType.RECRUITER)) {
      return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
          EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
              new ClientFatalEndpointsRequestError(ClientFatalEndpointsRequestError.TYPE.UNAUTHORIZED,
                  "User token invalid.")));
    }

    if (request == null || request.action == null || request.action.trim().isEmpty()) {
      return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
          new CommonResponseBody(
              new ClientFatalEndpointsRequestError(ClientFatalEndpointsRequestError.TYPE.INVALID_PARAMETER,
                  "Action parameter is required.")));
    }

    String subscriptionId;
    String stripeCustomerId;
    JSONObject userJsonObje;
    try (Connection conn = SQLManager.getConnection(false)) {
      userJsonObje = UsersEndpoint.executeGetUserByIdQuery(conn, userId, User.AccountType.RECRUITER,
          new String[] { "id" });
      if (userJsonObje == null) {
        conn.commit();
        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
            new CommonResponseBody(
                new ClientFatalEndpointsRequestError(ClientFatalEndpointsRequestError.TYPE.RESOURCE_DOES_NOT_EXIST,
                    "User with ID \"" + userId + "\" not found.")));
      }

      try (PreparedStatement prepStmtSelect = conn.prepareStatement(
          "SELECT stripe_subscription_id, stripe_customer_id FROM "
              + DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION + " WHERE user_recruiter_id = ?")) {
        prepStmtSelect.setLong(1, userId);
        try (ResultSet rs = prepStmtSelect.executeQuery()) {
          if (rs.next()) {
            subscriptionId = rs.getString("stripe_subscription_id");
            stripeCustomerId = rs.getString("stripe_customer_id");
          } else {
            conn.commit();
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                    new ClientFatalEndpointsRequestError(ClientFatalEndpointsRequestError.TYPE.RESOURCE_DOES_NOT_EXIST,
                        "No subscription found for user with ID " + userId + ".")));
          }
        }
      }

      conn.commit();
    } catch (SQLException e) {
      return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
          EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
              new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION,
                  "Failed to execute query in manageUserSubscription(): " + e.toString())));
    }

    try {
      Stripe.apiKey = BackendConstants.SecureData.STRIPE_API_SECRET;

      String returnUrl = "https://easyjobfill.com/dashboard/subscriptions";

      com.stripe.param.billingportal.SessionCreateParams.Builder portalParamsBuilder = com.stripe.param.billingportal.SessionCreateParams
          .builder()
          .setCustomer(stripeCustomerId)
          .setReturnUrl(returnUrl);

      if (request.action.equalsIgnoreCase("cancel_renewal")) {
        portalParamsBuilder.setFlowData(
            com.stripe.param.billingportal.SessionCreateParams.FlowData.builder()
                .setType(com.stripe.param.billingportal.SessionCreateParams.FlowData.Type.SUBSCRIPTION_CANCEL)
                .setSubscriptionCancel(
                    com.stripe.param.billingportal.SessionCreateParams.FlowData.SubscriptionCancel.builder()
                        .setSubscription(subscriptionId)
                        .build())
                .build());
      } else if (request.action.equalsIgnoreCase("change_product")) {
        portalParamsBuilder.setFlowData(
            com.stripe.param.billingportal.SessionCreateParams.FlowData.builder()
                .setType(com.stripe.param.billingportal.SessionCreateParams.FlowData.Type.SUBSCRIPTION_UPDATE)
                .setSubscriptionUpdate(
                    com.stripe.param.billingportal.SessionCreateParams.FlowData.SubscriptionUpdate.builder()
                        .setSubscription(subscriptionId)
                        .build())
                .build());
      } else if (request.action.equalsIgnoreCase("change_payment_method")) {
        portalParamsBuilder.setFlowData(
          com.stripe.param.billingportal.SessionCreateParams.FlowData.builder()
            .setType(com.stripe.param.billingportal.SessionCreateParams.FlowData.Type.PAYMENT_METHOD_UPDATE)
            .build()
        );
      } else if (request.action.equalsIgnoreCase("manage_subscription")) {
      } else {
        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
            new CommonResponseBody(
                new ClientFatalEndpointsRequestError(ClientFatalEndpointsRequestError.TYPE.INVALID_PARAMETER,
                    "Invalid action: " + request.action)));
      }

      com.stripe.param.billingportal.SessionCreateParams portalParams = portalParamsBuilder.build();

      com.stripe.model.billingportal.Session portalSession = com.stripe.model.billingportal.Session
          .create(portalParams);

      if (portalSession.getUrl() == null) {
        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
            EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                new ServerFatalEndpointsRequestError(
                    ServerFatalEndpointsRequestError.TYPE.ACTION_FAILED,
                    "Failed to create Stripe Customer Portal Session URL.")));
      }

      JSONObject rootJsonObje = new JSONObject();
      rootJsonObje.put("url", portalSession.getUrl());
      rootJsonObje.put("status", "OK");

      return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);

    } catch (StripeException e) {
      return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
          EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
              new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.ACTION_FAILED,
                  "Failed to update subscription on Stripe in manageUserSubscription(): " + e.toString())));
    }
  }

  /**
   * Helper method to map product names to Stripe Price IDs.
   */
  private String getStripePriceIdForProduct(String product) {
    switch (product.toLowerCase()) {
      // TODO: fill in the Starter price IDs from the Stripe dashboard (Product catalog)
      case "starter_monthly":
        return "";
      case "starter_annually":
        return "";
      case "basic_monthly":
        return "price_1QNGkhLIdxfKdmgTCLtLUVdm";
      case "semi_pro_monthly":
        return "price_1QNGnPLIdxfKdmgTEWcIIkcO";
      case "pro_monthly":
        return "price_1QNGnvLIdxfKdmgT53pUZmLU";
      case "basic_annually":
        return "price_1PS9GuLIdxfKdmgTcCWqycCs";
      case "semi_pro_annually":
        return "price_1PS9HBLIdxfKdmgTvIx45tV5";
      case "pro_annually":
        return "price_1PS9HRLIdxfKdmgT8LtbcHqA";
      default:
        return null;
    }
  }

  protected static JSONObject executeGetUserRecruiterSubscriptionJsonObjectQuery(Connection connection, long userId)
      throws SQLException {
    ResultSet reslSet = null;
    JSONObject resultJsonObje = new JSONObject();
    try (PreparedStatement prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM (SELECT * FROM " +
        DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION + " WHERE user_recruiter_id = ?) AS sq")) {
      prepStmt.setLong(1, userId);
      reslSet = prepStmt.executeQuery();
      if (reslSet.next()) {
        JSONObject rowToJsonObje = new JSONObject(reslSet.getString("row_to_json"));
        if (rowToJsonObje.isNull("last_payment_failed_at")) {
          Date createdAt = DateUtils.fromIso8601(rowToJsonObje.getString("created_at"));
          resultJsonObje.put("type", StringUtils.FormatUtils.formatStringToCamelCase(rowToJsonObje.getString("type")));
          resultJsonObje.put("createdAt", DateUtils.toIso8601NoMillis(createdAt));

          if (rowToJsonObje.isNull("automatic_renewal_canceled_at")) {
            resultJsonObje.put("isAutomaticRenewalEnabled", true);
          } else {
            long timeDiffThreshold;
            String paymFreqStrn = rowToJsonObje.getString("payment_frequency");
            if (paymFreqStrn.equals("monthly")) {
              timeDiffThreshold = TimeUnits.ONE_DAY * 30L;
            } else if (paymFreqStrn.equals("yearly")) {
              timeDiffThreshold = TimeUnits.ONE_DAY * 365L;
            } else {
              throw new IllegalStateException(
                  "Value for column \"payment_frequency\" is unhandled in #executeGetUserRecruiterSubscriptionQuery(): "
                      + paymFreqStrn);
            }
            if (System.currentTimeMillis() - createdAt.getTime() > timeDiffThreshold) {
              resultJsonObje.put("type", "free");
              resultJsonObje.put("createdAt", JSONObject.NULL);
              resultJsonObje.put("isAutomaticRenewalEnabled", false);
            } else {
              resultJsonObje.put("isAutomaticRenewalEnabled", false);
            }
          }
        } else {
          resultJsonObje.put("type", "free");
          resultJsonObje.put("createdAt", JSONObject.NULL);
          resultJsonObje.put("isAutomaticRenewalEnabled", false);
        }
      } else {
        resultJsonObje.put("type", "free");
        resultJsonObje.put("createdAt", JSONObject.NULL);
        resultJsonObje.put("isAutomaticRenewalEnabled", false);
      }
    } finally {
      SQLManager.closeQuietly(reslSet);
    }
    return resultJsonObje;
  }
}
