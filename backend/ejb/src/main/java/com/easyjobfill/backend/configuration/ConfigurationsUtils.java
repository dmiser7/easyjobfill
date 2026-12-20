package com.easyjobfill.backend.configuration;

import org.json.JSONException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Abstract configurations class for all configuration classes.
 */
public class ConfigurationsUtils {
    private static final Logger LOGGER = LoggerFactory.getLogger(ConfigurationsUtils.class);

    /**
     * Log a NullPointerException for parsing the JSON of a configuration entity.
     */
    protected static void logParseNullPointerException(String configEntityId, NullPointerException e) {
        // Note: The NullPointerException will not contain a message.
        LOGGER.error("Failed to update \"{}\" configurations: {}", configEntityId, e.toString());
    }

    /**
     * Log a JSON exception for parsing the JSON of a configuration entity.
     */
    protected static void logParseJSONException(String configEntityId, JSONException e) {
        LOGGER.error("Failed to update \"{}\" configurations: {}", configEntityId, e.getMessage());
    }

}
