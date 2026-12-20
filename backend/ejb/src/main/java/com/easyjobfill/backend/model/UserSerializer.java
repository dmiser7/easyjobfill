package com.easyjobfill.backend.model;

import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import com.easyjobfill.backend.util.DateUtils;
import org.json.JSONObject;

import java.io.IOException;

/**
 * The user serializer
 */
public class UserSerializer extends JsonSerializer<User> {

    @Override
    public void serialize(User user, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
        JSONObject userJsonObje = new JSONObject();
        userJsonObje.put("id", user.getId());
        userJsonObje.put("accountType", user.getAccountType() == null ? JSONObject.NULL : user.getAccountType().toString().toLowerCase());
        userJsonObje.put("name", user.getName());
        userJsonObje.put("password", user.getPassword());
        userJsonObje.put("firstName", user.getFirstName());
        userJsonObje.put("lastName", user.getLastName());
        if (user.getCountryCode() != 0) {
            userJsonObje.put("countryCode", user.getCountryCode());
        }
        userJsonObje.put("phoneNumber", user.getPhoneNumber());
        userJsonObje.put("emailAddress", user.getEmailAddress());
        if (user.getBirthDate() != null) {
            userJsonObje.put("birthDate", DateUtils.toIso8601NoMillis(user.getBirthDate()));
        }
        //userJsonObje.put("isVerified", user.isVerified());

        jsonGenerator.writeRawValue(userJsonObje.toString());
    }

}
