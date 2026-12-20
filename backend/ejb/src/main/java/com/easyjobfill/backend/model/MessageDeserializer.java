package com.easyjobfill.backend.model;

import com.easyjobfill.backend.util.DateUtils;
import com.easyjobfill.backend.util.SerializeUtils;
import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.deser.std.StdDeserializer;

import java.io.IOException;
import java.util.Date;

/**
 * The message deserializer
 */
public class MessageDeserializer extends StdDeserializer<Message> {

    public MessageDeserializer() {
        this(null);
    }

    public MessageDeserializer(Class<?> vc) {
        super(vc);
    }

    @Override
    public Message deserialize(JsonParser jp, DeserializationContext ctxt) throws IOException {
        JsonNode rootJsonNode = jp.getCodec().readTree(jp);
        long id = 0;
        String messageText = null;
        User sentFromUser = null;
        User sentToUser = null;
        Message.Status status = null;
        Date sentAt = null;

        if (rootJsonNode.has("id")) {
            id = rootJsonNode.get("id").longValue();
        }
        if (rootJsonNode.has("messageText")) {
            String messageTextStrn = rootJsonNode.get("messageText").asText();
            if (!messageTextStrn.equals("null")) {
                messageText = messageTextStrn;
            }
        }
        if (rootJsonNode.has("sentFromUser")) {
            String sentFromUserStrn = rootJsonNode.get("sentFromUser").toString();
            if (!sentFromUserStrn.equals("null")) {
                sentFromUser = SerializeUtils.deserialize(sentFromUserStrn, User.class);
            }
        }
        if (rootJsonNode.has("sentToUser")) {
            String sentToUserStrn = rootJsonNode.get("sentToUser").toString();
            if (!sentToUserStrn.equals("null")) {
                sentToUser = SerializeUtils.deserialize(sentToUserStrn, User.class);
            }
        }
        if (rootJsonNode.has("status")) {
            // This regex replaces every capital letter with an underscore and the letter itself lowercase.
            String enumFrmtd = rootJsonNode.get("status").asText().replaceAll("([A-Z])", "_$1").toUpperCase();
            status = Message.Status.valueOf(enumFrmtd);
        }
        if (rootJsonNode.has("sentAt")) {
            String sentAtStrn = rootJsonNode.get("sentAt").asText();
            if (!sentAtStrn.equals("null")) {
                sentAt = DateUtils.fromIso8601(sentAtStrn);
            }
        }
        return new Message(id, messageText, sentFromUser, sentToUser, status, sentAt);
    }

}
