package com.easyjobfill.backend.model;

import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import com.easyjobfill.backend.util.DateUtils;
import org.json.JSONObject;

import java.io.IOException;

/**
 * The user log serializer
 */
public class UserLogSerializer extends JsonSerializer<UserLog> {

    @Override
    public void serialize(UserLog userLog, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
        JSONObject jsonObje = new JSONObject();
        jsonObje.put("user_id", userLog.getUserId());
        jsonObje.put("changed_name_at", (userLog.getChangedNameAt() == null) ? null : DateUtils.toIso8601(userLog.getChangedNameAt()));
        jsonObje.put("created_geofence_at", (userLog.getCreatedGeofenceAt() == null) ? null : DateUtils.toIso8601(userLog.getCreatedGeofenceAt()));
        jsonObje.put("created_geofence_poll_at", (userLog.getCreatedGeofencePollAt() == null) ? null : DateUtils.toIso8601(userLog.getCreatedGeofencePollAt()));
        jsonObje.put("created_geofence_topic_at", (userLog.getCreatedGeofenceTopicAt() == null) ? null : DateUtils.toIso8601(userLog.getCreatedGeofenceTopicAt()));

        jsonGenerator.writeRawValue(jsonObje.toString());
    }

}
