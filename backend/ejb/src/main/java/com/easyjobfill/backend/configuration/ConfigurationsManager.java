package com.easyjobfill.backend.configuration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Map;

/**
 * The configurations manager
 */
public final class ConfigurationsManager {
    private static final Logger LOGGER = LoggerFactory.getLogger(ConfigurationsManager.class);
    private static final int TOTAL_CONFIGURATION_ENTITIES = 2;
    private static boolean sDidInitializationRun;
    private static boolean sAreConfigurationsInitialized;

    private ConfigurationsManager() { }

    /**
     * Initialize all the configuration JSONs.
     * @return  0 if all configuration updated successfully
     *          1 if not all configurations updated successfully
     *         -1 if list contains an invalid JSONs
     *         -2 if list is null or empty
     */
    public static int initConfigurations(Map<String, String> configurationEntityKeyJsonObjectMap) {
        int numEntitiesInitialized = 0;
        if (RegulationConfigurations.parseFromJson(configurationEntityKeyJsonObjectMap.get(
                RegulationConfigurations.ID))) {
            numEntitiesInitialized++;
        }
        if (ResourceValidationConfigurations.parseFromJson(configurationEntityKeyJsonObjectMap.get(
                ResourceValidationConfigurations.ID))) {
            numEntitiesInitialized++;
        }

        sDidInitializationRun = true;

        if (numEntitiesInitialized == TOTAL_CONFIGURATION_ENTITIES) {
            LOGGER.info("Configurations successfully initialized");
            sAreConfigurationsInitialized = true;
            return 0;
        } else {
            LOGGER.error("Failed to initialize " + (TOTAL_CONFIGURATION_ENTITIES - numEntitiesInitialized) +
                    " configuration entit(ies).");
            sAreConfigurationsInitialized = false;
            return 1;
        }
    }

    public static boolean didInitializationRun() {
        return sDidInitializationRun;
    }

    public static boolean areConfigurationsInitialized() {
        return sAreConfigurationsInitialized;
    }

}
