package com.easyjobfill.backend.model;

import com.easyjobfill.backend.util.DateUtils;
import com.easyjobfill.backend.util.DevLogger;
import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.deser.std.StdDeserializer;

import java.io.IOException;
import java.util.Date;

/**
 * The user deserializer
 */
public class UserDeserializer extends StdDeserializer<User> {

    public UserDeserializer() {
        this(null);
    }

    public UserDeserializer(Class<?> vc) {
        super(vc);
    }

    @Override
    public User deserialize(JsonParser jp, DeserializationContext ctxt) throws IOException {
        JsonNode rootJsonNode = jp.getCodec().readTree(jp);
        long id = 0;
        User.AccountType accountType = null;
        String name = null;
        String pass = null;
        int cntrCode = 0;
        String firstName = null;
        String lastName = null;
        String phoneNumb = null;
        String emailAddr = null;
        Date birthDate = null;
        boolean isVerified = false;

        if (rootJsonNode.has("id")) {
            id = rootJsonNode.get("id").longValue();
        }
        if (rootJsonNode.has("accountType")) {
            String accntTypeText = rootJsonNode.get("accountType").asText();
            if (accntTypeText.equals("searchFirm")) {
                accountType = User.AccountType.SEARCH_FIRM;
            } else {
                accountType = User.AccountType.valueOf(accntTypeText.toUpperCase());
            }
        }
        if (rootJsonNode.has("name")) {
            name = rootJsonNode.get("name").asText();
        }
        if (rootJsonNode.has("password")) {
            pass = rootJsonNode.get("password").asText();
        }
        if (rootJsonNode.has("firstName")) {
            String firstNameStrn = rootJsonNode.get("firstName").asText();
            if (!firstNameStrn.equals("null")) {
                firstName = firstNameStrn;
            }
        }
        if (rootJsonNode.has("lastName")) {
            String lastNameStrn = rootJsonNode.get("lastName").asText();
            if (!lastNameStrn.equals("null")) {
                lastName = lastNameStrn;
            }
        }
        if (rootJsonNode.has("countryCode")) {
            cntrCode = rootJsonNode.get("countryCode").asInt();
        }
        if (rootJsonNode.has("phoneNumber")) {
            String phoneNumbStrn = rootJsonNode.get("phoneNumber").asText();
            if (!phoneNumbStrn.equals("null")) {
                phoneNumb = phoneNumbStrn;
            }
        }
        if (rootJsonNode.has("emailAddress")) {
            String emailAddrStrn = rootJsonNode.get("emailAddress").asText();
            if (!emailAddrStrn.equals("null")) {
                emailAddr = emailAddrStrn;
            }
        }
        if (rootJsonNode.has("birthDate")) {
            String birthDateStrn = rootJsonNode.get("birthDate").asText();
            if (!birthDateStrn.equals("null")) {
                birthDate = DateUtils.fromIso8601(birthDateStrn);
            }
        }
        if (rootJsonNode.has("isVerified")) {
            isVerified = rootJsonNode.get("isVerified").asBoolean();
        }
        return new User(id, accountType, name, pass, cntrCode, phoneNumb, emailAddr, firstName, lastName, birthDate, isVerified);
    }

}
