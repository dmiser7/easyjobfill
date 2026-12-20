package com.easyjobfill.backend.model;

import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.deser.std.StdDeserializer;
import com.easyjobfill.backend.util.DateUtils;

import java.io.IOException;
import java.util.Date;

/**
 * The company deserializer
 */
public class CompanyDeserializer extends StdDeserializer<Company> {

    public CompanyDeserializer() {
        this(null);
    }

    public CompanyDeserializer(Class<?> vc) {
        super(vc);
    }

    @Override
    public Company deserialize(JsonParser jp, DeserializationContext ctxt) throws IOException {
        JsonNode rootJsonNode = jp.getCodec().readTree(jp);
        long id = 0;
        String name = null;
        Date createdAt = null;

        if (rootJsonNode.has("id")) {
            id = rootJsonNode.get("id").longValue();
        }
        if (rootJsonNode.has("name")) {
            String nameStrn = rootJsonNode.get("name").asText();
            if (!nameStrn.equals("null")) {
                name = nameStrn;
            }
        }
        if (rootJsonNode.has("createdAt")) {
            String createdAtStrn = rootJsonNode.get("createdAt").asText();
            if (!createdAtStrn.equals("null")) {
                createdAt = DateUtils.fromIso8601(createdAtStrn);
            }
        }
        return new Company(id, name, createdAt);
    }

}
