package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.model.User;
import com.easyjobfill.backend.util.DateUtils;
import com.easyjobfill.backend.util.Logger;
import org.json.JSONException;
import org.json.JSONObject;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.Consumes;
import javax.ws.rs.POST;
import javax.ws.rs.Path;
import javax.ws.rs.Produces;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.Response;
import java.math.BigDecimal;
import java.sql.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * The Stripe webhooks endpoint
 */
@Path("/stripe_webhooks")
public class StripeWebhookEndpoint {
    private static final Logger LOGGER = new Logger(StripeWebhookEndpoint.class);
    private static final Pattern URL_PARAM_USER_ID_PATTERN = Pattern.compile("user_id=([0-9]+)");
    private static final Pattern URL_PARAM_SUBSCRIPTION_TYPE_PATTERN = Pattern.compile("subscription_type=([a-zA-Z_]+)");
    private static final Pattern URL_PARAM_PAYMENT_FREQUENCY_PATTERN = Pattern.compile("payment_frequency=([a-zA-Z]+)");

    /**
     * Stripe subscription created webhook
     */
    @POST @Path("/manage_subscription")
    @Consumes("application/json") @Produces("application/json")
    public Response stripeManageSubscriptionWebhook(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                                     String responseBody) {
        LOGGER.trace("Endpoint: stripePaymentSubmittedWebhook");
        JSONObject responseBodyJsonObje = new JSONObject(responseBody);
        String stripeWebhookType = responseBodyJsonObje.getString("type");

        if (stripeWebhookType.equals("checkout.session.completed")) {
            String successUrl;
            String stripeCustomerId;
            String stripeSubscriptionId;
            long stripeAmountTotalShifted;
            try {
                JSONObject dataJsonObje = responseBodyJsonObje.getJSONObject("data");
                JSONObject objectJsonObje = dataJsonObje.getJSONObject("object");
                successUrl = objectJsonObje.getString("success_url");
                stripeCustomerId = objectJsonObje.getString("customer");
                stripeSubscriptionId = objectJsonObje.getString("subscription");
                stripeAmountTotalShifted = objectJsonObje.getLong("amount_total");
            } catch (JSONException e) {
                LOGGER.error("Failed to create user subscription in Stripe webhook method #stripeManageSubscriptionWebhook():" +
                        " Failed to get one or more JSON key values from Stripe JSON object: " + e);
                return EndpointsResponseProcessor.createResponseWithEmptyBodyAndStatusOk();
            }

            double stripeAmountTotal = stripeAmountTotalShifted / 100d;

            long urlQueryParamUserId;
            String urlQueryParamSubscriptionType;
            String urlQueryParamPaymentFrequency;
            Matcher matcher = URL_PARAM_USER_ID_PATTERN.matcher(successUrl);
            if (matcher.find()) {
                urlQueryParamUserId = Long.parseLong(matcher.group(1));
            } else {
                LOGGER.error("Failed to create user subscription in Stripe webhook method #stripeManageSubscriptionWebhook():" +
                        " Failed to get value for parameter \"user_id\" from Stripe cancel URL. Subscription ID: " + stripeSubscriptionId);
                return EndpointsResponseProcessor.createResponseWithEmptyBodyAndStatusOk();
            }
            matcher = URL_PARAM_SUBSCRIPTION_TYPE_PATTERN.matcher(successUrl);
            if (matcher.find()) {
                urlQueryParamSubscriptionType = matcher.group(1);
            } else {
                LOGGER.error("Failed to create user subscription in Stripe webhook method #stripeManageSubscriptionWebhook():" +
                        " Failed to get value for parameter \"subscription_type\" from Stripe cancel URL. Subscription ID: " + stripeSubscriptionId);
                return EndpointsResponseProcessor.createResponseWithEmptyBodyAndStatusOk();
            }
            matcher = URL_PARAM_PAYMENT_FREQUENCY_PATTERN.matcher(successUrl);
            if (matcher.find()) {
                urlQueryParamPaymentFrequency = matcher.group(1);
            } else {
                LOGGER.error("Failed to create user subscription in Stripe webhook method #stripeManageSubscriptionWebhook():" +
                        " Failed to get value for parameter \"payment_frequency\" from Stripe cancel URL. Subscription ID: " + stripeSubscriptionId);
                return EndpointsResponseProcessor.createResponseWithEmptyBodyAndStatusOk();
            }

            try (Connection conn = SQLManager.getConnection(false)) {
                JSONObject userJsonObje = UsersEndpoint.executeGetUserByIdQuery(conn, urlQueryParamUserId, User.AccountType.RECRUITER, new String[] { "id" });
                if (userJsonObje == null) {
                    conn.commit();
                    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                            new CommonResponseBody(new ClientFatalEndpointsRequestError(ClientFatalEndpointsRequestError.TYPE.RESOURCE_DOES_NOT_EXIST,
                                    "User with ID \"{}\" not found.", urlQueryParamUserId)));
                }

                // Insert or update the subscription and reset any previously failed payment flag.
                PreparedStatement prepStmt = conn.prepareStatement("INSERT INTO " + DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION +
                        " (user_recruiter_id,type,payment_method,payment_frequency,amount_paid," +
                        "stripe_customer_id,stripe_subscription_id,created_at,automatic_renewal_canceled_at,last_payment_failed_at)" +
                        " VALUES (?,?,?,?,?,?,?,?,NULL,NULL)" +
                        " ON CONFLICT (user_recruiter_id) DO UPDATE SET type = EXCLUDED.type, amount_paid = EXCLUDED.amount_paid," +
                        " payment_method = EXCLUDED.payment_method, payment_frequency = EXCLUDED.payment_frequency," +
                        " created_at = EXCLUDED.created_at, automatic_renewal_canceled_at = NULL," +
                        " last_payment_failed_at = NULL, stripe_subscription_id = EXCLUDED.stripe_subscription_id, stripe_customer_id = EXCLUDED.stripe_customer_id");
                prepStmt.setLong(1, urlQueryParamUserId);
                prepStmt.setObject(2, urlQueryParamSubscriptionType, java.sql.Types.OTHER);
                prepStmt.setObject(3, "credit_card", java.sql.Types.OTHER);
                prepStmt.setObject(4, urlQueryParamPaymentFrequency, java.sql.Types.OTHER);
                prepStmt.setBigDecimal(5, new BigDecimal(stripeAmountTotal));
                prepStmt.setString(6, stripeCustomerId);
                prepStmt.setString(7, stripeSubscriptionId);
                prepStmt.setTimestamp(8, new Timestamp(System.currentTimeMillis()), DateUtils.getUTCCalendar());
                prepStmt.executeUpdate();

                conn.commit();
            } catch (SQLException e) {
                LOGGER.error("Failed to create user subscription in Stripe webhook method #stripeManageSubscriptionWebhook():" +
                        " Failed to execute query: " + e);
                return EndpointsResponseProcessor.createResponseWithEmptyBodyAndStatusOk();
            }
        } else if (stripeWebhookType.equals("invoice.payment_failed")) {
            String stripeCustomerId;
            String stripeSubscriptionId;
            try {
                JSONObject dataJsonObje = responseBodyJsonObje.getJSONObject("data");
                JSONObject objectJsonObje = dataJsonObje.getJSONObject("object");
                stripeCustomerId = objectJsonObje.getString("customer");
                stripeSubscriptionId = objectJsonObje.getString("subscription");
            } catch (JSONException e) {
                LOGGER.error("Failed to cancel user subscription in Stripe webhook method #stripeManageSubscriptionWebhook():" +
                        " Failed to get one or more JSON key values from Stripe JSON object: " + e);
                return EndpointsResponseProcessor.createResponseWithEmptyBodyAndStatusOk();
            }

            try (Connection conn = SQLManager.getConnection(false)) {
                PreparedStatement prepStmt = conn.prepareStatement("SELECT user_recruiter_id FROM " + DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION +
                        " WHERE stripe_customer_id = ? AND stripe_subscription_id = ? AND last_payment_failed_at IS NULL");
                prepStmt.setString(1, stripeCustomerId);
                prepStmt.setString(2, stripeSubscriptionId);
                ResultSet reslSet = prepStmt.executeQuery();

                if (reslSet.next()) {
                    long userId = reslSet.getLong("user_recruiter_id");
                    prepStmt = conn.prepareStatement("UPDATE " + DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION +
                            " SET last_payment_failed_at = ? WHERE user_recruiter_id = ?");
                    prepStmt.setTimestamp(1, new Timestamp(System.currentTimeMillis()), DateUtils.getUTCCalendar());
                    prepStmt.setLong(2, userId);
                    prepStmt.executeUpdate();
                }

                conn.commit();
            } catch (SQLException e) {
                LOGGER.error("Failed to cancel user subscription in Stripe webhook method #stripeManageSubscriptionWebhook():" +
                        " Failed to execute query: " + e);
                return EndpointsResponseProcessor.createResponseWithEmptyBodyAndStatusOk();
            }
        } else if (stripeWebhookType.equals("invoice.paid")) {
            // New branch: Clear the last_payment_failed_at flag if a previously failed user payment succeeded.
            String stripeCustomerId;
            String stripeSubscriptionId;
            long stripeAmountTotalShifted;
            try {
                JSONObject dataJsonObje = responseBodyJsonObje.getJSONObject("data");
                JSONObject objectJsonObje = dataJsonObje.getJSONObject("object");
                stripeCustomerId = objectJsonObje.getString("customer");
                stripeSubscriptionId = objectJsonObje.getString("subscription");
                stripeAmountTotalShifted = objectJsonObje.getLong("total");
            } catch (JSONException e) {
                LOGGER.error("Failed to update user subscription in invoice.paid event in Stripe webhook method #stripeManageSubscriptionWebhook():" +
                        " Failed to get one or more JSON key values from Stripe JSON object: " + e);
                return EndpointsResponseProcessor.createResponseWithEmptyBodyAndStatusOk();
            }

            double stripeAmountTotal = stripeAmountTotalShifted / 100d;

            try (Connection conn = SQLManager.getConnection(false)) {
                PreparedStatement prepStmt = conn.prepareStatement("UPDATE " + DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION +
                        " SET last_payment_failed_at = NULL, amount_paid = ? " +
                        " WHERE stripe_customer_id = ? AND stripe_subscription_id = ?");
                prepStmt.setBigDecimal(1, new BigDecimal(stripeAmountTotal));
                prepStmt.setString(2, stripeCustomerId);
                prepStmt.setString(3, stripeSubscriptionId);
                int rowsUpdated = prepStmt.executeUpdate();
                if (rowsUpdated == 0) {
                    LOGGER.error("No subscription record updated in invoice.paid webhook for stripeCustomerId: " +
                            stripeCustomerId + ", stripeSubscriptionId: " + stripeSubscriptionId);
                }
                conn.commit();
            } catch (SQLException e) {
                LOGGER.error("Failed to update user subscription in invoice.paid webhook in Stripe webhook method #stripeManageSubscriptionWebhook():" +
                        " Failed to execute query: " + e);
                return EndpointsResponseProcessor.createResponseWithEmptyBodyAndStatusOk();
            }
        } else if (stripeWebhookType.equals("customer.subscription.updated")) {
            try {
                JSONObject sub = responseBodyJsonObje.getJSONObject("data").getJSONObject("object");
                String stripeCustomerId = sub.getString("customer");
                String stripeSubscriptionId = sub.getString("id");
                boolean cancelAtPeriodEnd = sub.optBoolean("cancel_at_period_end", false);
                String status = sub.getString("status"); // active, past_due, unpaid, paused, canceled

                try (Connection conn = SQLManager.getConnection(false)) {
                    if (cancelAtPeriodEnd) {
                        PreparedStatement ps = conn.prepareStatement(
                            "UPDATE " + DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION +
                            " SET automatic_renewal_canceled_at = COALESCE(automatic_renewal_canceled_at, ?) " +
                            " WHERE stripe_customer_id = ? AND stripe_subscription_id = ?"
                        );
                        ps.setTimestamp(1, new Timestamp(System.currentTimeMillis()), DateUtils.getUTCCalendar());
                        ps.setString(2, stripeCustomerId);
                        ps.setString(3, stripeSubscriptionId);
                        ps.executeUpdate();
                    }
                    // Optional: react to status transitions (past_due/unpaid → restrict features, etc.)
                    conn.commit();
                }
            } catch (JSONException | SQLException e) {
                LOGGER.error("Failed to process customer.subscription.updated: " + e);
                return EndpointsResponseProcessor.createResponseWithEmptyBodyAndStatusOk();
            }

        } else if (stripeWebhookType.equals("customer.subscription.deleted")) {
            try {
                JSONObject sub = responseBodyJsonObje.getJSONObject("data").getJSONObject("object");
                String stripeCustomerId = sub.getString("customer");
                String stripeSubscriptionId = sub.getString("id");
                long canceledAt = sub.optLong("canceled_at", System.currentTimeMillis());

                try (Connection conn = SQLManager.getConnection(false)) {
                    PreparedStatement ps = conn.prepareStatement(
                        "UPDATE " + DbConstants.SQL.Users.TBL_USER_RECRUITER_SUBSCRIPTION +
                        " SET automatic_renewal_canceled_at = COALESCE(automatic_renewal_canceled_at, ?)" +
                        " WHERE stripe_customer_id = ? AND stripe_subscription_id = ?"
                    );
                    ps.setTimestamp(1, new Timestamp(canceledAt * 1000L), DateUtils.getUTCCalendar());
                    ps.setString(2, stripeCustomerId);
                    ps.setString(3, stripeSubscriptionId);
                    ps.executeUpdate();

                    // Optional: also null out stripe_subscription_id and/or mark type/status as “ended”.
                    conn.commit();
                }
            } catch (JSONException | SQLException e) {
                LOGGER.error("Failed to process customer.subscription.deleted: " + e);
                return EndpointsResponseProcessor.createResponseWithEmptyBodyAndStatusOk();
            }
        }
        return EndpointsResponseProcessor.createResponseWithEmptyBodyAndStatusOk();
    }
}


/*

Example Stripe webhooks:

-------------------------------------------
checkout.session.completed:
{
  "id": "evt_1PPEOMLIdxfKdmgThY11Yjng",
  "object": "event",
  "api_version": "2023-10-16",
  "created": 1717811305,
  "data": {
    "object": {
      "id": "cs_live_a16DxET4wdIHRUvPXoVDUUCtchirdY8Sa21kXDlg5WpRN1Qc8kIJt1mL6w",
      "object": "checkout.session",
      "after_expiration": null,
      "allow_promotion_codes": null,
      "amount_subtotal": 22,
      "amount_total": 22,
      "automatic_tax": {
        "enabled": false,
        "liability": null,
        "status": null
      },
      "billing_address_collection": null,
      "cancel_url": "https://easyjobfill.com/dashboard/payments/confirmation?success=false",
      "client_reference_id": null,
      "client_secret": null,
      "consent": null,
      "consent_collection": null,
      "created": 1717811286,
      "currency": "usd",
      "currency_conversion": null,
      "custom_fields": [

      ],
      "custom_text": {
        "after_submit": null,
        "shipping_address": null,
        "submit": null,
        "terms_of_service_acceptance": null
      },
      "customer": "cus_QFjsF38uNlPXVL",
      "customer_creation": "always",
      "customer_details": {
        "address": {
          "city": null,
          "country": "US",
          "line1": null,
          "line2": null,
          "postal_code": "68524",
          "state": null
        },
        "email": "ajtest781@yahoo.com",
        "name": "Adrian Bartyczak",
        "phone": null,
        "tax_exempt": "none",
        "tax_ids": [

        ]
      },
      "customer_email": null,
      "expires_at": 1717897686,
      "invoice": "in_1PPEOKLIdxfKdmgT6SGc96WT",
      "invoice_creation": null,
      "livemode": true,
      "locale": null,
      "metadata": {
      },
      "mode": "subscription",
      "payment_intent": null,
      "payment_link": null,
      "payment_method_collection": "always",
      "payment_method_configuration_details": {
        "id": "pmc_1PC9zALIdxfKdmgTvFeqSkgD",
        "parent": null
      },
      "payment_method_options": {
        "card": {
          "request_three_d_secure": "automatic"
        }
      },
      "payment_method_types": [
        "card",
        "link",
        "cashapp"
      ],
      "payment_status": "paid",
      "phone_number_collection": {
        "enabled": false
      },
      "recovered_from": null,
      "saved_payment_method_options": {
        "allow_redisplay_filters": [
          "always"
        ],
        "payment_method_remove": null,
        "payment_method_save": null
      },
      "setup_intent": null,
      "shipping_address_collection": null,
      "shipping_cost": null,
      "shipping_details": null,
      "shipping_options": [

      ],
      "status": "complete",
      "submit_type": null,
      "subscription": "sub_1PPEOKLIdxfKdmgTK1cSHU7F",
      "success_url": "https://easyjobfill.com/dashboard/payments/confirmation?used_id=193146&subscription_type=semi_pro&payment_frequency=yearly&success=true",
      "total_details": {
        "amount_discount": 0,
        "amount_shipping": 0,
        "amount_tax": 0
      },
      "ui_mode": "hosted",
      "url": null
    }
  },
  "livemode": true,
  "pending_webhooks": 1,
  "request": {
    "id": null,
    "idempotency_key": null
  },
  "type": "checkout.session.completed"
}
-------------------------------------------

-------------------------------------------
invoice.paid:
{
  "id": "evt_1PPEONLIdxfKdmgTDLGbkQS8",
  "object": "event",
  "api_version": "2023-10-16",
  "created": 1717811305,
  "data": {
    "object": {
      "id": "in_1PPEOKLIdxfKdmgT6SGc96WT",
      "object": "invoice",
      "account_country": "US",
      "account_name": "easyJOBFILL",
      "account_tax_ids": null,
      "amount_due": 0,
      "amount_paid": 0,
      "amount_remaining": 0,
      "amount_shipping": 0,
      "application": null,
      "application_fee_amount": null,
      "attempt_count": 0,
      "attempted": true,
      "auto_advance": false,
      "automatic_tax": {
        "enabled": false,
        "liability": null,
        "status": null
      },
      "billing_reason": "subscription_create",
      "charge": null,
      "collection_method": "charge_automatically",
      "created": 1717811304,
      "currency": "usd",
      "custom_fields": null,
      "customer": "cus_QFjsF38uNlPXVL",
      "customer_address": {
        "city": null,
        "country": "US",
        "line1": null,
        "line2": null,
        "postal_code": "68524",
        "state": null
      },
      "customer_email": "ajtest781@yahoo.com",
      "customer_name": "Adrian Bartyczak",
      "customer_phone": null,
      "customer_shipping": null,
      "customer_tax_exempt": "none",
      "customer_tax_ids": [

      ],
      "default_payment_method": null,
      "default_source": null,
      "default_tax_rates": [

      ],
      "description": null,
      "discount": null,
      "discounts": [

      ],
      "due_date": null,
      "effective_at": 1717811304,
      "ending_balance": 22,
      "footer": null,
      "from_invoice": null,
      "hosted_invoice_url": "https://invoice.stripe.com/i/acct_1P03QjLIdxfKdmgT/live_YWNjdF8xUDAzUWpMSWR4ZktkbWdULF9RRmpzZmw2MmhXdWMzWE1WS09COVdWaFRNdXBHRXBrLDEwODM1MjEwNw0200hXFLbOSG?s=ap",
      "invoice_pdf": "https://pay.stripe.com/invoice/acct_1P03QjLIdxfKdmgT/live_YWNjdF8xUDAzUWpMSWR4ZktkbWdULF9RRmpzZmw2MmhXdWMzWE1WS09COVdWaFRNdXBHRXBrLDEwODM1MjEwNw0200hXFLbOSG/pdf?s=ap",
      "issuer": {
        "type": "self"
      },
      "last_finalization_error": null,
      "latest_revision": null,
      "lines": {
        "object": "list",
        "data": [
          {
            "id": "il_1PPEOKLIdxfKdmgTVnztIPZ7",
            "object": "line_item",
            "amount": 22,
            "amount_excluding_tax": 22,
            "currency": "usd",
            "description": "1 × Test - Semi Pro - Monthly (at $0.22 / year)",
            "discount_amounts": [

            ],
            "discountable": true,
            "discounts": [

            ],
            "invoice": "in_1PPEOKLIdxfKdmgT6SGc96WT",
            "livemode": true,
            "metadata": {
            },
            "period": {
              "end": 1749347304,
              "start": 1717811304
            },
            "plan": {
              "id": "price_1PO9pwLIdxfKdmgT8rTWkluv",
              "object": "plan",
              "active": true,
              "aggregate_usage": null,
              "amount": 22,
              "amount_decimal": "22",
              "billing_scheme": "per_unit",
              "created": 1717555468,
              "currency": "usd",
              "interval": "year",
              "interval_count": 1,
              "livemode": true,
              "metadata": {
              },
              "meter": null,
              "nickname": null,
              "product": "prod_QEd6e2U66Xwyhq",
              "tiers_mode": null,
              "transform_usage": null,
              "trial_period_days": null,
              "usage_type": "licensed"
            },
            "price": {
              "id": "price_1PO9pwLIdxfKdmgT8rTWkluv",
              "object": "price",
              "active": true,
              "billing_scheme": "per_unit",
              "created": 1717555468,
              "currency": "usd",
              "custom_unit_amount": null,
              "livemode": true,
              "lookup_key": null,
              "metadata": {
              },
              "nickname": null,
              "product": "prod_QEd6e2U66Xwyhq",
              "recurring": {
                "aggregate_usage": null,
                "interval": "year",
                "interval_count": 1,
                "meter": null,
                "trial_period_days": null,
                "usage_type": "licensed"
              },
              "tax_behavior": "unspecified",
              "tiers_mode": null,
              "transform_quantity": null,
              "type": "recurring",
              "unit_amount": 22,
              "unit_amount_decimal": "22"
            },
            "proration": false,
            "proration_details": {
              "credited_items": null
            },
            "quantity": 1,
            "subscription": "sub_1PPEOKLIdxfKdmgTK1cSHU7F",
            "subscription_item": "si_QFjsqqbbzjnFdQ",
            "tax_amounts": [

            ],
            "tax_rates": [

            ],
            "type": "subscription",
            "unit_amount_excluding_tax": "22"
          }
        ],
        "has_more": false,
        "total_count": 1,
        "url": "/v1/invoices/in_1PPEOKLIdxfKdmgT6SGc96WT/lines"
      },
      "livemode": true,
      "metadata": {
      },
      "next_payment_attempt": null,
      "number": "0795EDC7-0001",
      "on_behalf_of": null,
      "paid": true,
      "paid_out_of_band": false,
      "payment_intent": null,
      "payment_settings": {
        "default_mandate": null,
        "payment_method_options": {
          "acss_debit": null,
          "bancontact": null,
          "card": {
            "request_three_d_secure": "automatic"
          },
          "customer_balance": null,
          "konbini": null,
          "sepa_debit": null,
          "us_bank_account": null
        },
        "payment_method_types": null
      },
      "period_end": 1717811304,
      "period_start": 1717811304,
      "post_payment_credit_notes_amount": 0,
      "pre_payment_credit_notes_amount": 0,
      "quote": null,
      "receipt_number": null,
      "rendering": null,
      "rendering_options": null,
      "shipping_cost": null,
      "shipping_details": null,
      "starting_balance": 0,
      "statement_descriptor": null,
      "status": "paid",
      "status_transitions": {
        "finalized_at": 1717811304,
        "marked_uncollectible_at": null,
        "paid_at": 1717811304,
        "voided_at": null
      },
      "subscription": "sub_1PPEOKLIdxfKdmgTK1cSHU7F",
      "subscription_details": {
        "metadata": {
        }
      },
      "subtotal": 22,
      "subtotal_excluding_tax": 22,
      "tax": null,
      "test_clock": null,
      "total": 22,
      "total_discount_amounts": [

      ],
      "total_excluding_tax": 22,
      "total_tax_amounts": [

      ],
      "transfer_data": null,
      "webhooks_delivered_at": null
    }
  },
  "livemode": true,
  "pending_webhooks": 1,
  "request": {
    "id": null,
    "idempotency_key": null
  },
  "type": "invoice.paid"
}
-------------------------------------------
invoice.payment_failed:
{
  "request": {
    "idempotency_key": null,
    "id": null
  },
  "data": {
    "object": {
      "date": 1718493389,
      "amount_paid": 0,
      "amount_remaining": 2000,
      "customer_shipping": null,
      "metadata": {},
      "livemode": false,
      "total_tax_amounts": [],
      "rendering_options": null,
      "discount": null,
      "amount_shipping": 0,
      "issuer": {
        "type": "self"
      },
      "billing": "charge_automatically",
      "statement_descriptor": null,
      "transfer_data": null,
      "number": "BE695663-0001",
      "tax_percent": null,
      "quote": null,
      "auto_advance": true,
      "discounts": [],
      "subtotal_excluding_tax": 2000,
      "period_start": 1718493389,
      "from_invoice": null,
      "amount_due": 2000,
      "id": "in_1PS5piIQhpL2H6uv6NYfvZ3Q",
      "payment_settings": {
        "default_mandate": null,
        "payment_method_types": null,
        "payment_method_options": null
      },
      "customer_address": null,
      "test_clock": null,
      "paid_out_of_band": false,
      "forgiven": false,
      "on_behalf_of": null,
      "created": 1718493389,
      "custom_fields": null,
      "customer_phone": null,
      "ending_balance": 0,
      "rendering": {
        "amount_tax_display": null,
        "pdf": {
          "page_size": "letter"
        }
      },
      "tax": null,
      "period_end": 1718493389,
      "webhooks_delivered_at": 1718493390,
      "subscription_details": {
        "metadata": null
      },
      "subtotal": 2000,
      "customer_email": null,
      "application_fee": null,
      "payment_intent": "pi_3PS5piIQhpL2H6uv09QdIRqe",
      "next_payment_attempt": 1718946991,
      "object": "invoice",
      "status": "open",
      "invoice_pdf": "https://pay.stripe.com/invoice/acct_1Cjw0UIQhpL2H6uv/test_YWNjdF8xQ2p3MFVJUWhwTDJINnV2LF9RSWhFYTQ5a1Nzb0R3MmVvMzVWcXVibHlVNHFSQVR2LDEwOTAzNDI3OA0200BaQgPoOC/pdf?s=ap",
      "footer": null,
      "shipping_details": null,
      "description": "(created by Stripe CLI)",
      "subscription": null,
      "starting_balance": 0,
      "total": 2000,
      "pre_payment_credit_notes_amount": 0,
      "account_name": "Fundly",
      "currency": "usd",
      "account_country": "US",
      "lines": {
        "data": [
          {
            "unit_amount_excluding_tax": "2000",
            "metadata": {},
            "livemode": false,
            "description": "(created by Stripe CLI)",
            "subscription": null,
            "type": "invoiceitem",
            "discounts": [],
            "price": {
              "tax_behavior": "unspecified",
              "metadata": {},
              "product": "prod_QIhDTgtE1h6VFB",
              "livemode": false,
              "created": 1718493346,
              "recurring": null,
              "active": false,
              "unit_amount_decimal": "2000",
              "billing_scheme": "per_unit",
              "unit_amount": 2000,
              "type": "one_time",
              "transform_quantity": null,
              "tiers_mode": null,
              "nickname": null,
              "lookup_key": null,
              "currency": "usd",
              "id": "price_1PS5p0IQhpL2H6uv7NViJ5KX",
              "custom_unit_amount": null,
              "object": "price"
            },
            "amount_excluding_tax": 2000,
            "currency": "usd",
            "id": "ii_1PS5phIQhpL2H6uvYpFSw1gp",
            "discountable": true,
            "plan": null,
            "discount_amounts": [],
            "amount": 2000,
            "period": {
              "start": 1718493389,
              "end": 1718493389
            },
            "quantity": 1,
            "unique_id": "il_1PS5phIQhpL2H6uvVBrZRQ7R",
            "proration": false,
            "tax_amounts": [],
            "tax_rates": [],
            "invoice_item": "ii_1PS5phIQhpL2H6uvYpFSw1gp",
            "proration_details": {
              "credited_items": null
            },
            "invoice": "in_1PS5piIQhpL2H6uv6NYfvZ3Q",
            "object": "line_item"
          }
        ],
        "total_count": 1,
        "has_more": false,
        "url": "/v1/invoices/in_1PS5piIQhpL2H6uv6NYfvZ3Q/lines",
        "object": "list"
      },
      "total_discount_amounts": [],
      "finalized_at": 1718493390,
      "attempt_count": 1,
      "default_tax_rates": [],
      "charge": "ch_3PS5piIQhpL2H6uv0nLkL5T4",
      "last_finalization_error": null,
      "default_source": null,
      "shipping_cost": null,
      "total_excluding_tax": 2000,
      "post_payment_credit_notes_amount": 0,
      "default_payment_method": null,
      "due_date": null,
      "billing_reason": "manual",
      "effective_at": 1718493390,
      "account_tax_ids": null,
      "automatic_tax": {
        "liability": null,
        "enabled": false,
        "status": null
      },
      "receipt_number": null,
      "application": null,
      "collection_method": "charge_automatically",
      "customer_tax_ids": [],
      "hosted_invoice_url": "https://invoice.stripe.com/i/acct_1Cjw0UIQhpL2H6uv/test_YWNjdF8xQ2p3MFVJUWhwTDJINnV2LF9RSWhFYTQ5a1Nzb0R3MmVvMzVWcXVibHlVNHFSQVR2LDEwOTAzNDI3OA0200BaQgPoOC?s=ap",
      "paid": false,
      "closed": false,
      "attempted": true,
      "customer_name": null,
      "status_transitions": {
        "finalized_at": 1718493390,
        "paid_at": null,
        "voided_at": null,
        "marked_uncollectible_at": null
      },
      "customer": "cus_QIhExPleTwzGjy",
      "customer_tax_exempt": "none",
      "latest_revision": null
    }
  },
  "livemode": false,
  "created": 1718493478,
  "id": "evt_1PS5r8IQhpL2H6uvYBqmYsJp",
  "api_version": "2018-05-21",
  "type": "invoice.payment_failed",
  "pending_webhooks": 2,
  "object": "event"
}
-------------------------------------------
*/
