package com.easyjobfill.backend.model;

import com.easyjobfill.backend.util.DateUtils;
import com.easyjobfill.backend.util.StringUtils;
import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import org.json.JSONObject;

import java.io.IOException;

/**
 * The subscription serializer
 */
public class SubscriptionSerializer extends JsonSerializer<Subscription> {

    @Override
    public void serialize(Subscription subscription, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
        JSONObject jsonObje = new JSONObject();
        jsonObje.put("id", subscription.getId());
        jsonObje.put("status", subscription.getStatus() == null ? JSONObject.NULL : StringUtils.FormatUtils.formatStringToCamelCase(subscription.getStatus().toString()));
        jsonObje.put("type", StringUtils.FormatUtils.formatStringToCamelCase(subscription.getType().toString()));
        jsonObje.put("paymentMethod", subscription.getPaymentMethod() == null ? JSONObject.NULL : StringUtils.FormatUtils.formatStringToCamelCase(subscription.getPaymentMethod().toString()));
        jsonObje.put("paymentFrequency", subscription.getPaymentFrequency() == null ? JSONObject.NULL : StringUtils.FormatUtils.formatStringToCamelCase(subscription.getPaymentFrequency().toString()));
        jsonObje.put("amountPaid", subscription.getAmountPaid());
        if (subscription.getCreatedAt() != null) {
            jsonObje.put("createdAt", DateUtils.toIso8601NoMillis(subscription.getCreatedAt()));
        }
        if (subscription.getCanceledAt() != null) {
            jsonObje.put("canceledAt", DateUtils.toIso8601NoMillis(subscription.getCanceledAt()));
        }
        jsonObje.put("userId", subscription.getUserId());

        jsonGenerator.writeRawValue(jsonObje.toString());
    }

}
