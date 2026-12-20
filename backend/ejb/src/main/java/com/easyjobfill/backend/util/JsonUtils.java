package com.easyjobfill.backend.util;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.*;

/**
 * JSON utilities
 *
 * Note: The JsonSpecialUtils class is a counterpart to this class and contain special JSON utilities.
 */
public class JsonUtils {
    private static final Logger LOGGER = LoggerFactory.getLogger(JsonUtils.class);

    /**
     * JSON format utilities
     */
    public static final class FormatUtils {

        public static JSONObject formatKeysToCamelCase(JSONObject json) {
            JSONArray keys = json.names();
            if (keys != null) {
                for(int i = 0; i < keys.length(); ++i) {
                    String keyName = (String)keys.get(i);
                    Object keyObje;
                    if (keyName.contains("_")) {
                        keyObje = json.remove(keyName);
                        json.put(StringUtils.FormatUtils.formatStringToCamelCase(keyName), keyObje);
                    } else {
                        keyObje = json.get(keyName);
                    }

                    if (keyObje instanceof JSONObject) {
                        formatKeysToCamelCase((JSONObject)keyObje);
                    }
                }
            }

            return json;
        }

        /**
         * Add the string value of each root object in the JSON to a list.
         */
        public static List<String> formatJsonArrayRootObjectsToList(JSONArray jsonArray) {
            List<String> list;
            if (jsonArray != null) {
                list = new ArrayList<>(jsonArray.length());

                for (int i = 0; i < jsonArray.length(); i++) {
                    list.add(jsonArray.get(i).toString());
                }
            } else {
                return null;
            }
            return list;
        }

    }

    /**
     * JSON convert utilities
     */
    public static final class ConvertUtils {

        /**
         * Convert a JSON array to an int array.
         */
        public static int[] convertJsonArrayToIntArray(JSONArray jsonArray) throws JSONException {
            int[] idList = new int[jsonArray.length()];
            for (int i = 0; i < jsonArray.length(); i++) {
                idList[i] = jsonArray.getInt(i);
            }
            return idList;
        }

        /**
         * Convert a JSON array to a long array.
         */
        public static long[] convertJsonArrayToLongArray(JSONArray jsonArray) throws JSONException {
            long[] idList = new long[jsonArray.length()];
            for (int i = 0; i < jsonArray.length(); i++) {
                idList[i] = jsonArray.getLong(i);
            }
            return idList;
        }

        /**
         * Convert a long array to a JSON array.
         */
        public static JSONArray convertLongArrayToJsonArray(Long[] longObjects) throws JSONException {
            JSONArray newJsonArray = new JSONArray();
            for (long l : longObjects) {
                newJsonArray.put(l);
            }
            return newJsonArray;
        }

        /**
         * Convert a key-JSON object String map to a JSON object containing key-JSON object pairs.
         */
        public static JSONObject convertKeyJsonObjectStringMapToJsonObject(
                Map<String, String> jsonObjectKeyStringMap) {
            JSONObject keyJsonObjePairsJsonObje = new JSONObject();
            for (Map.Entry<String, String> jsonObjectKeyStringMapEntry : jsonObjectKeyStringMap.entrySet()) {
                keyJsonObjePairsJsonObje.put(jsonObjectKeyStringMapEntry.getKey(),
                        new JSONObject(jsonObjectKeyStringMapEntry.getValue()));
            }
            return keyJsonObjePairsJsonObje;
        }

    }

    /**
     * JSON check utilities
     */
    public static final class CheckUtils {

        /**
         * Check if a JSON array contains a value.
         * @param jsonArray The JSON array of objects
         * @param value     The value to check for
         */
        public static boolean checkIfJsonArrayContainsValue(JSONArray jsonArray, Object value) {
            for (int i = 0; i < jsonArray.length(); i++) {
                Object jsonArrayValue = jsonArray.getLong(i);
                if (jsonArrayValue.equals(value)) {
                    return true;
                }
            }
            return false;
        }

    }

    /**
     * Remove the key from the JSON object string recursively.
     */
    public static String removeKey(String key, String json) {
        // TODO: Implement this method in the same way described at https://stackoverflow.com/a/24183876.
        // Note: removeKeys2() did not work and only removed the leading underscore in a key.
        return json.replaceAll("\"" + key + "\"[ ]*:[^,}\\]]*[,]?", "");
    }

    /**
     * Remove the key from the JSON object string recursively.
     */
//    public static void removeKey2(JSONObject json, String keyToDelete) {
//        JSONArray keys = json.names();
//
//        for (int i = 0; i < keys.length(); i++) {
//            String key = (String) keys.get(i);
//            Object obj = null;
//
//            if (key.equals(keyToDelete)) {
//                json.remove(key);
//            } else {
//                obj = json.get(key);
//            }
//
//            Note that obj != null will not work and JSONObject#isNull() will have to be used instead
//            if (obj != null && obj instanceof JSONObject) {
//                formatKeysToCamelCase((JSONObject) obj);
//            }
//        }
//    }

    /**
     * Remove the keys from the JSON object string recursively.
     */
    public static String removeKeys(String[] keys, String jsonString) {
        for (String key : keys) {
            jsonString = JsonUtils.removeKey(key, jsonString);
        }
        return jsonString;
    }

    /**
     * JSON remove utilities
     */
    public static final class RemoveUtils {

        /**
         * Remove a value from a JSON array.
         */
        public static JSONArray removeJSONArrayValue(JSONArray jsonArray, Object value) throws JSONException {
            for (int i = 0; i < jsonArray.length(); i++) {
                Object jsonArrayValue = jsonArray.get(i);
                //if (LangUtils.CompareUtils.compareObjects(jsonArrayValue, value) == 0) {
                if (jsonArrayValue.equals(value)) {
                    jsonArray.remove(i);
                }
            }
            return jsonArray;
        }

        /**
         * Remove a key from all child objects and arrays in a JSON object.
         */
        public static JSONObject removeJSONKey(JSONObject jsonObject, String key) throws JSONException {
            JSONObject jsonObjeCopy = new JSONObject(jsonObject.toString());
            removeJSONKeyHelper(jsonObjeCopy, key);
            return jsonObjeCopy;
        }

        /**
         * Remove a value from all child objects and arrays in a JSON array.
         */
        public static JSONArray removeJSONArrayValue(JSONArray jsonArray, String value) throws JSONException {
            JSONArray copyJsonArray = new JSONArray(jsonArray.toString());
            JSONObject rootJsonObje = new JSONObject();
            rootJsonObje.put("root_log", copyJsonArray);
            removeJSONKeyHelper(rootJsonObje, value);
            return copyJsonArray;
        }

        private static void removeJSONKeyHelper(JSONObject jsonObje, String key) throws JSONException {
            jsonObje.remove(key);
            Iterator<String> it = jsonObje.keys();
            while (it.hasNext()) {
                String jsonObjeKeyName = it.next();
                Object jsonObjeChildObje = jsonObje.get(jsonObjeKeyName);
                if (jsonObjeChildObje instanceof JSONArray) {
                    JSONArray jsonArray = ((JSONArray) jsonObjeChildObje);
                    int size = jsonArray.length();
                    for (int i = 0; i < size; i++) {
                        if (jsonArray.get(i) instanceof JSONObject) {
                            removeJSONKeyHelper(jsonArray.getJSONObject(i), key);
                        }
                    }
                }
                if (jsonObjeChildObje instanceof JSONObject) {
                    removeJSONKeyHelper(((JSONObject) jsonObjeChildObje), key);
                }
            }
        }

    }

    /**
     * Print utilities
     */
    public static final class PrintUtils {

        /**
         * Print the keys of a JSON object.
         */
        public static void printJsonObjectKeys(JSONObject jsonObject) {
            Iterator<?> keys = jsonObject.keys();
            int counter = 0;
            while (keys.hasNext()) {
                counter++;
                String key = (String) keys.next();
                System.out.print(key + ", ");
                if (counter == 4) {
                    counter = 0;
                    System.out.println();
                }
            }
        }

    }

    /**
     * JSON extract utilities
     */
    public static final class ExtractUtils {

        /**
         * Extract the values of a node from all objects of a JSON array.
         *
         * @param jsonArray The JSON array of objects
         * @param key       The key of the node to check against
         * @throws JSONException If the JSON array contains anything other than a JSON object or the class type does not
         *                       match the type of the JSON "id" node
         */
        public static <T> List<T> extractNodeValuesFromJsonObjects(JSONArray jsonArray, String key) throws JSONException {
            List<T> idList = new ArrayList<>();
            for (int i = 0; i < jsonArray.length(); i++) {
                JSONObject jsonObje = jsonArray.getJSONObject(i);
                idList.add((T) jsonObje.get(key));
            }
            return idList;
        }

        /**
         * Extract the JSON objects of a JSON array with a node value.
         * @param jsonArray The JSON array of objects
         * @param key The key of the node to check against
         * @return The JSON array containing the nodes or null if no nodes with the given key-value pair was found.
         * @throws JSONException If the JSON array contains anything other than a JSON object
         * @throws IllegalArgumentException If the node of the given key does not exist in one of the JSON objects
         */
        public static JSONArray extractJsonObjectsWithNodeValue(JSONArray jsonArray, String key, Object value) throws JSONException, IllegalArgumentException {
            JSONArray newJsonArray = new JSONArray();
            for (int i = 0; i < jsonArray.length(); i++) {
                JSONObject jsonObje = jsonArray.getJSONObject(i);
                if (!jsonObje.has(key)) {
                    throw new IllegalArgumentException("A JSON object in the JSON array does not contain a node with" +
                            " key \"" + key + "\".");
                }
                try {
                    if (!jsonObje.isNull(key) && LangUtils.CompareUtils.doObjectsMatch(jsonObje.get(key), value)) {
                        newJsonArray.put(jsonObje);
                    }
                } catch (ClassCastException e) {
                    LOGGER.error("Class type of value does not match class type of json object node: {}", e.toString());
                }
            }
            return newJsonArray;
        }

    }

}
