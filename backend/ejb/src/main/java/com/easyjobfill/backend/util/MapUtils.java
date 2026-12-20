package com.easyjobfill.backend.util;

import org.json.JSONArray;

import java.util.HashMap;
import java.util.Map;

/**
 * Map utilities
 */
public class MapUtils {

    /**
     * Map extract utilities
     */
    public static final class ExtractUtils {

        /**
         * Extract all the values of a HashMap to a JSON array.
         */
        public static <S, T> JSONArray extractAllValuesToJsonArray(HashMap<S, T> map) {
            JSONArray newJsonArray = new JSONArray();
            for (Map.Entry<S, T> entry : map.entrySet()) {
                newJsonArray.put(entry.getValue());
            }
            return newJsonArray;
        }

    }

}
