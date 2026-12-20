package com.easyjobfill.backend.util;

import java.util.Arrays;
import java.util.stream.IntStream;
import java.util.stream.LongStream;

public final class ArrayUtils {

    public static class ConvertUtils {

        public static Integer[] convertIntPrimitiveArrayToIntegerObjectArray(final int[] array) {
            return IntStream.of(array).boxed().toArray(Integer[]::new);
        }

        public static Long[] convertLongPrimitiveArrayToLongObjectArray(final long[] array) {
            return LongStream.of(array).boxed().toArray(Long[]::new);
        }

        public static int[] convertIntegerObjectArrayToIntPrimitiveArray(final Integer[] array) {
            return Arrays.stream(array).mapToInt(Integer::intValue).toArray();
        }

        public static long[] convertLongObjectArrayToLongPrimitiveArray(final Long[] array) {
            return Arrays.stream(array).mapToLong(Long::longValue).toArray();
        }

    }

    /**
     * Array concatenate utilities
     */
    public static final class ConcatenateUtils {

        public static <T> T[] concatenateArrays(T[] first, T[]... remaining) {
            int len = first.length;
            for (T[] array : remaining) {
                len += array.length;
            }
            T[] finalArr = Arrays.copyOf(first, len);
            int offset = first.length;
            for (T[] array : remaining) {
                System.arraycopy(array, 0, finalArr, offset, array.length);
                offset += array.length;
            }
            return finalArr;
        }

    }

    /**
     * Array add utilities
     */
    public static final class AddUtils {

        /**
         * Same as {@link #appendItemToIntegerArray(int[], int, boolean)} but append if exists by default.
         */
        public static int[] appendItemToIntegerArray(int[] array, int item) {
            return appendItemToIntegerArray(array, item, true);
        }

        /**
         * Append an item to an integer array.
         * @param array The array to append to
         * @param item The item to append
         * @param appendIfExists Whether to not append the item if it already exists in the array
         * @return The array with a length of 1 greater with the last element being the appended item
         */
        public static int[] appendItemToIntegerArray(int[] array, int item, boolean appendIfExists) {
            boolean needToAppend = false;
            if (appendIfExists) {
                needToAppend = true;
            } else {
                boolean exists = false;
                for (int arrayItem : array) {
                    if (arrayItem == item) {
                        exists = true;
                        break;
                    }
                }
                if (!exists) {
                    needToAppend = true;
                }
            }
            if (needToAppend) {
                int[] newArray = Arrays.copyOf(array, array.length + 1);
                newArray[newArray.length - 1] = item;
                return newArray;
            }
            return array;
        }

        /**
         * Same as {@link #appendItemToIntegerArray(int[], int, boolean)} but append if exists by default.
         */
        public static long[] appendItemToLongArray(long[] array, long item) {
            return appendItemToLongArray(array, item, true);
        }

        /**
         * Append an item to a long array.
         * @param array The array to append to
         * @param item The item to append
         * @param appendIfExists Whether to not append the item if it already exists in the array
         * @return The array with a length of 1 greater with the last element being the appended item
         */
        public static long[] appendItemToLongArray(long[] array, long item, boolean appendIfExists) {
            boolean needToAppend = false;
            if (appendIfExists) {
                needToAppend = true;
            } else {
                boolean exists = false;
                for (long arrayItem : array) {
                    if (arrayItem == item) {
                        exists = true;
                        break;
                    }
                }
                if (!exists) {
                    needToAppend = true;
                }
            }
            if (needToAppend) {
                long[] newArray = Arrays.copyOf(array, array.length + 1);
                newArray[newArray.length - 1] = item;
                return newArray;
            }
            return array;
        }

    }

}
