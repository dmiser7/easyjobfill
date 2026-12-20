package com.easyjobfill.backend.model;

import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import com.easyjobfill.backend.util.DateUtils;
import com.easyjobfill.backend.util.StringUtils;
import org.json.JSONObject;

import java.io.IOException;

/**
 * The candidate serializer
 */
public class CandidateSerializer extends JsonSerializer<Candidate> {

    @Override
    public void serialize(Candidate candidate, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
        JSONObject jsonObje = new JSONObject();
        jsonObje.put("id", candidate.getId());
        jsonObje.put("firstName", candidate.getFirstName());
        jsonObje.put("lastName", candidate.getLastName());
        jsonObje.put("countryCode", candidate.getCountryCode());
        jsonObje.put("phoneNumber", candidate.getPhoneNumber());
        jsonObje.put("emailAddress", candidate.getEmailAddress());
        if (candidate.getBirthDate() != null) {
            jsonObje.put("birthDate", DateUtils.toIso8601NoMillis(candidate.getBirthDate()));
        }
        jsonObje.put("resumeFilePdfId", candidate.getResumeFilePdfId());
        jsonObje.put("status", candidate.getStatus() == null ? JSONObject.NULL : StringUtils.FormatUtils.formatStringToCamelCase(candidate.getStatus().toString()));
        jsonObje.put("userEmployeeComment", candidate.getUserEmployeeComment() == null ? JSONObject.NULL : candidate.getUserEmployeeComment());

        jsonGenerator.writeRawValue(jsonObje.toString());
    }

}
