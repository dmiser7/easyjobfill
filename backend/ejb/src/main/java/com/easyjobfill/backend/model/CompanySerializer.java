package com.easyjobfill.backend.model;

import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import com.easyjobfill.backend.util.DateUtils;
import org.json.JSONObject;

import java.io.IOException;

/**
 * The company serializer
 */
public class CompanySerializer extends JsonSerializer<Company> {

    @Override
    public void serialize(Company company, JsonGenerator jsonGenerator, SerializerProvider serializerProvider) throws IOException {
        JSONObject jsonObje = new JSONObject();
        jsonObje.put("id", company.getId());
        jsonObje.put("name", company.getName());
        if (company.getCreatedAt() != null) {
            jsonObje.put("createdAt", DateUtils.toIso8601NoMillis(company.getCreatedAt()));
        }

        jsonGenerator.writeRawValue(jsonObje.toString());
    }

}
