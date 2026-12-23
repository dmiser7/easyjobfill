package com.easyjobfill.backend.model;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.deser.std.StdDeserializer;
import com.easyjobfill.backend.util.DateUtils;

import java.io.IOException;
import java.util.Date;

/**
 * The candidate deserializer
 */
public class CandidateDeserializer extends StdDeserializer<Candidate> {

    public CandidateDeserializer() {
        this(null);
    }

    public CandidateDeserializer(Class<?> vc) {
        super(vc);
    }

    @Override
    public Candidate deserialize(JsonParser jp, DeserializationContext ctxt) throws IOException {
        JsonNode rootJsonNode = jp.getCodec().readTree(jp);
        long id = 0;
        String firstName = null;
        String lastName = null;
        int countryCode = 0;
        String phoneNumber = null;
        String emailAddress = null;
        Date birthDate = null;
        long resumeFilePdfId = 0;
        String status = null;
        String userEmployeeComment = null;

        if (rootJsonNode.has("id")) {
            id = rootJsonNode.get("id").longValue();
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
            countryCode = rootJsonNode.get("countryCode").asInt();
        }
        if (rootJsonNode.has("phoneNumber")) {
            String phoneNumbStrn = rootJsonNode.get("phoneNumber").asText();
            if (!phoneNumbStrn.equals("null")) {
                phoneNumber = phoneNumbStrn;
            }
        }
        if (rootJsonNode.has("emailAddress")) {
            String emailAddrStrn = rootJsonNode.get("emailAddress").asText();
            if (!emailAddrStrn.equals("null")) {
                emailAddress = emailAddrStrn;
            }
        }
        if (rootJsonNode.has("birthDate")) {
            String birthDateStrn = rootJsonNode.get("birthDate").asText();
            if (!birthDateStrn.equals("null")) {
                birthDate = DateUtils.fromIso8601(birthDateStrn);
            }
        }
        if (rootJsonNode.has("resumeFilePdfId")) {
            resumeFilePdfId = rootJsonNode.get("resumeFilePdfId").longValue();
        }
        if (rootJsonNode.has("status")) {
            // This regex replaces every capital letter with an underscore and the letter itself lowercase.
            String enumFrmtd = rootJsonNode.get("status").asText().replaceAll("([A-Z])", "_$1").toUpperCase();
            // Any status key the admin has set up is allowed (letters and underscores only).
            if (!enumFrmtd.matches("[A-Z][A-Z_]{0,79}")) {
                throw new IllegalArgumentException("Invalid candidate status: " + rootJsonNode.get("status").asText());
            }
            status = enumFrmtd;
        }
        if (rootJsonNode.has("userEmployeeComment") && !rootJsonNode.get("userEmployeeComment").isNull()) {
            userEmployeeComment = rootJsonNode.get("userEmployeeComment").asText();
        }
        return new Candidate(id, firstName, lastName, countryCode, phoneNumber, emailAddress, birthDate,
                resumeFilePdfId, status, userEmployeeComment, null, null, 0);
    }

}
