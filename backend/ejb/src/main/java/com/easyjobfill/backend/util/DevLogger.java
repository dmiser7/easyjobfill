package com.easyjobfill.backend.util;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.Date;
import java.util.List;
import java.util.Map;

/**
 * A development logger
 */
public class DevLogger {
    private static int sBreakpointNum = 1;

    /**
     * Create the objects string.
     */
    private static String createObjectsString(Object... objects) {
        StringBuilder strnBuld = new StringBuilder();
        for (int i = 0; i < objects.length; i++) {
            Object obje = objects[i];
            if (obje == null) {
                strnBuld.append("null").append("\n");
            } else if (obje.getClass().isArray()) {
                if (obje instanceof int[]) {
                    int[] array = (int[]) obje;
                    strnBuld.append("Array:\n");
                    for (Object obje1 : array) {
                        strnBuld.append("  ");
                        strnBuld.append((obje1 == null) ? "null" : obje1.toString()).append("\n");
                    }
                } else if (obje instanceof long[]) {
                    long[] array = (long[]) obje;
                    strnBuld.append("Array:\n");
                    for (Object obje1 : array) {
                        strnBuld.append("  ");
                        strnBuld.append((obje1 == null) ? "null" : obje1.toString()).append("\n");
                    }
                } else if (obje instanceof Double[]) {
                    Double[] array = (Double[]) obje;
                    strnBuld.append("Array:\n");
                    for (Object obje1 : array) {
                        strnBuld.append("  ");
                        strnBuld.append((obje1 == null) ? "null" : obje1.toString()).append("\n");
                    }
                } else if (obje instanceof String[]) {
                    String[] array = (String[]) obje;
                    strnBuld.append("Array:\n");
                    for (Object obje1 : array) {
                        if (obje1 == null) {
                            strnBuld.append("  null\n");
                        } else {
                            strnBuld.append("  \"").append(obje1).append("\"\n");
                        }
                    }
                }
//            } else if (obje instanceof org.apache.commons.collections.map.HashedMap) {
//                strnBuld.append("Map:\n");
//                for (Object entry : ((org.apache.commons.collections.map.HashedMap) obje).entrySet()) {
//                    strnBuld.append("  ").append(entry.toString()).append("\n");
//                }
            } else if (obje instanceof List) {
                List objects1 = (List) obje;
                strnBuld.append("List:\n");
                for (Object obje1 : objects1) {
                    if (obje1 == null) {
                        strnBuld.append("  null\n");
                    } else {
                        strnBuld.append("  ").append(SerializeUtils.serialize(obje1)).append("\n");
                    }
                }
            } else if (obje instanceof Map) {
                strnBuld.append("Map:\n");
                for (Object entry : ((Map) obje).entrySet()) {
                    if (entry == null) {
                        strnBuld.append("  null\n");
                    } else {
                        strnBuld.append("  ").append(entry).append("\n");
                    }
                }
            } else if (obje instanceof String) {
                strnBuld.append("\"").append(obje).append("\"\n");
            } else {
                strnBuld.append(obje).append("\n");
            }
        }
        if (strnBuld.length() > 0) {
            strnBuld.setLength(strnBuld.length() - 1);
        }
        return strnBuld.toString();
    }

    /**
     * Print the given output within the development log top and bottom separators.
     */
    public static void printGivenOutput(Object object, boolean includeTopAndBottomSeparators) {
        if (includeTopAndBottomSeparators) {
            System.out.println("\n==============  DEV LOG  ==============");
        }
        String objeStrn;
        if (object == null) {
            objeStrn = "null";
        } else {
            if (object instanceof JSONObject) {
                try {
                    objeStrn = ((JSONObject) object).toString(4);
                } catch (JSONException e) {
                    objeStrn = "<JSONObject is invalid>";
                }
            } else if (object instanceof JSONArray) {
                try {
                    objeStrn = ((JSONArray) object).toString(4);
                } catch (JSONException e) {
                    objeStrn = "<JSONArray is invalid>";
                }
            } else {
                objeStrn = object.toString();
            }
        }
        System.out.println((object == null) ? "null" : objeStrn);
        if (includeTopAndBottomSeparators) {
            System.out.println("==============  ! DEV LOG  ==============");
        }
    }

    /**
     * Log the output.
     */
    public static void log(Object... objects) {
        printGivenOutput(createObjectsString(objects), true);
    }

    /**
     * Print a breakpoint.
     */
    public static void printBreakpoint(int num) {
        System.out.println("\n========== BREAKPOINT: " + num + " ==========");
    }

    /**
     * Get the type of an object.
     * @return A string representing the object's type
     */
    public static String getObjectType(Object obje) {
        if (obje instanceof Integer) {
            return "Integer";
        } else if (obje instanceof Long) {
            return "Long";
        } else if (obje instanceof Double) {
            return "Double";
        } else if (obje instanceof String) {
            return "String";
        } else if (obje instanceof Date) {
            return "Date";
        } else if (obje instanceof List) {
            return "List";
        } else if (obje instanceof Map) {
            return "Map";
        } else {
            return "Unknown";
        }
    }

}
