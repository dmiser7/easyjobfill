package com.easyjobfill.backend.model;

import com.easyjobfill.backend.util.DateUtils;
import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.deser.std.StdDeserializer;

import java.io.IOException;
import java.math.BigDecimal;
import java.util.Date;

/**
 * The subscription deserializer
 */
public class SubscriptionDeserializer extends StdDeserializer<Subscription> {

    public SubscriptionDeserializer() {
        this(null);
    }

    public SubscriptionDeserializer(Class<?> vc) {
        super(vc);
    }

    @Override
    public Subscription deserialize(JsonParser jp, DeserializationContext ctxt) throws IOException {
        JsonNode rootJsonNode = jp.getCodec().readTree(jp);
        long id = 0;
        Subscription.Type type = null;
        Subscription.Status status = null;
        Subscription.PaymentMethod paymentMethod = null;
        Subscription.PaymentFrequency paymentFrequency = null;
        BigDecimal amountPaid = null;
        Date createdAt = null;
        Date canceledAt = null;
        long userId = 0;

        if (rootJsonNode.has("id")) {
            id = rootJsonNode.get("id").longValue();
        }
        if (rootJsonNode.has("type")) {
            // This regex replaces every capital letter with an underscore and the letter itself lowercase.
            String enumFrmtd = rootJsonNode.get("type").asText().replaceAll("([A-Z])", "_$1").toUpperCase();
            type = Subscription.Type.valueOf(enumFrmtd);
        }
        if (rootJsonNode.has("status")) {
            // Regex explanation: See "type".
            String enumFrmtd = rootJsonNode.get("status").asText().replaceAll("([A-Z])", "_$1").toUpperCase();
            status = Subscription.Status.valueOf(enumFrmtd);
        }
        if (rootJsonNode.has("paymentMethod")) {
            // Regex explanation: See "type".
            String enumFrmtd = rootJsonNode.get("paymentMethod").asText().replaceAll("([A-Z])", "_$1").toUpperCase();
            paymentMethod = Subscription.PaymentMethod.valueOf(enumFrmtd);
        }
        if (rootJsonNode.has("paymentFrequency")) {
            // Regex explanation: See "type".
            String enumFrmtd = rootJsonNode.get("paymentFrequency").asText().replaceAll("([A-Z])", "_$1").toUpperCase();
            paymentFrequency = Subscription.PaymentFrequency.valueOf(enumFrmtd);
        }
        if (rootJsonNode.has("amountPaid")) {
            amountPaid = rootJsonNode.get("amountPaid").decimalValue();
        }
        if (rootJsonNode.has("createdAt")) {
            String strn = rootJsonNode.get("createdAt").asText();
            if (!strn.equals("null")) {
                createdAt = DateUtils.fromIso8601(strn);
            }
        }
        if (rootJsonNode.has("canceledAt")) {
            String strn = rootJsonNode.get("canceledAt").asText();
            if (!strn.equals("null")) {
                canceledAt = DateUtils.fromIso8601(strn);
            }
        }
        if (rootJsonNode.has("userId")) {
            userId = rootJsonNode.get("userId").longValue();
        }
        return new Subscription(id, type, status, paymentMethod, paymentFrequency, amountPaid, createdAt, canceledAt, userId);
    }

}
