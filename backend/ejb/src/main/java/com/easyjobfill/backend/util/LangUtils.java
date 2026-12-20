package com.easyjobfill.backend.util;

import java.util.*;

/**
 * Language utilities
 */
public class LangUtils {

    /**
     * Language compare utilities
     */
    public static final class CompareUtils {

        /**
         * Check if two objects match.
         * @throws ClassCastException If the class type of obje2 does not match the class type of obje1
         * @throws IllegalArgumentException If a comparison for the object's class type is not implemented
         */
        public static boolean doObjectsMatch(Object obje1, Object obje2) throws ClassCastException, IllegalArgumentException {
            return compareObjects(obje1, obje2) == 0;
        }

        /**
         * Compare two objects.
         * @return -1 if object 1 is less than object 2, 0 if object 1 is equal to object 2 and 1 if object 1 is greater
         *         than object 2
         * @throws ClassCastException If the class type of obje2 does not match the class type of obje1
         * @throws IllegalArgumentException If a comparison for the object's class type is not implemented
         */
        public static int compareObjects(Object obje1, Object obje2) throws ClassCastException, IllegalArgumentException {
            int compResl;
            if (obje1 instanceof Integer) {
                compResl = ((Integer) obje1).compareTo((Integer) obje2);
            } else if (obje1 instanceof Long) {
                compResl = ((Long) obje1).compareTo((Long) obje2);
            } else if (obje1 instanceof Double) {
                compResl = ((Double) obje1).compareTo((Double) obje2);
            } else if (obje1 instanceof String) {
                compResl = ((String) obje1).compareTo((String) obje2);
            } else if (obje1 instanceof Date) {
                compResl = ((Date) obje1).compareTo((Date) obje2);
            } else {
                throw new IllegalArgumentException("Object class type not found");
            }
            return compResl;
        }

    }

}
