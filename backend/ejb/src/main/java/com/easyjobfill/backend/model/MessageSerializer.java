package com.easyjobfill.backend.model;

import com.easyjobfill.backend.util.DateUtils;
import com.easyjobfill.backend.util.SerializeUtils;
import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import org.json.JSONObject;

import java.io.IOException;

/**
 * The message serializer
 */
public class MessageSerializer extends JsonSerializer<Message> {

    @Override
    public void serialize(Message message, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
        JSONObject jsonObje = new JSONObject();
        jsonObje.put("id", message.getId());
        jsonObje.put("messageText", message.getMessageText());
        if (message.getSentFromUser() != null) {
            jsonObje.put("sentFromUser", new JSONObject(SerializeUtils.serialize(message.getSentFromUser())));
        }
        if (message.getSentToUser() != null) {
            jsonObje.put("sentToUser", new JSONObject(SerializeUtils.serialize(message.getSentToUser())));
        }
        if (message.getSentAt() != null) {
            jsonObje.put("sentAt", DateUtils.toIso8601NoMillis(message.getSentAt()));
        }

        jsonGenerator.writeRawValue(jsonObje.toString());
    }

}
