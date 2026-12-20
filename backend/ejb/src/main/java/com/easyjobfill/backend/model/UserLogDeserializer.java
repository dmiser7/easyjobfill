package com.easyjobfill.backend.model;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.deser.std.StdDeserializer;
import com.easyjobfill.backend.util.DateUtils;

import java.io.IOException;
import java.util.Date;

/**
 * The user log deserializer
 */
public class UserLogDeserializer extends StdDeserializer<UserLog> {

    public UserLogDeserializer() {
        this(null);
    }

    public UserLogDeserializer(Class<?> vc) {
        super(vc);
    }

    @Override
    public UserLog deserialize(JsonParser jp, DeserializationContext ctxt) throws IOException {
        JsonNode node = jp.getCodec().readTree(jp);
        long userId = 0;
        Date changedNameAt = null;
        Date createdGGeofAt = null;
        Date createdGeofPollAt = null;
        Date createdGeofTopicAt = null;
        if (node.has("userId")) {
            userId = node.get("userId").longValue();
        }
        if (node.has("changed_name_at")) {
            String changedNameAtStrn = node.get("changed_name_at").asText();
            if (!changedNameAtStrn.equals("null")) {
                changedNameAt = DateUtils.fromIso8601(changedNameAtStrn);
            }
        }
        if (node.has("created_geofence_at")) {
            String createdGeofAtStrn = node.get("created_geofence_at").asText();
            if (!createdGeofAtStrn.equals("null")) {
                createdGGeofAt = DateUtils.fromIso8601(createdGeofAtStrn);
            }
        }
        if (node.has("created_geofence_poll_at")) {
            String createdGeofPollAtStrn = node.get("created_geofence_poll_at").asText();
            if (!createdGeofPollAtStrn.equals("null")) {
                createdGeofPollAt = DateUtils.fromIso8601(createdGeofPollAtStrn);
            }
        }
        if (node.has("created_geofence_topic_at")) {
            String createdGeofTopicAtStrn = node.get("created_geofence_topic_at").asText();
            if (!createdGeofTopicAtStrn.equals("null")) {
                createdGeofTopicAt = DateUtils.fromIso8601(createdGeofTopicAtStrn);
            }
        }
        return new UserLog(userId, changedNameAt, createdGGeofAt, createdGeofPollAt, createdGeofTopicAt);
    }

}
