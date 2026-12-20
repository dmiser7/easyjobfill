package com.easyjobfill.backend.util;

import java.security.SecureRandom;

/**
 * Secure random utilities
 */
public class SecureRandomUtils {
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    /**
     * Generate a secure random integer from 0 to [maxValue - 1].
     * @param maxValue The maximum value
     */
    public static int generateSecureRandomInt(int maxValue) {
        return SECURE_RANDOM.nextInt(maxValue);
    }

    /**
     * Generate N secure random digits. Note: Number may have at most one leading zero.
     * @param numDigits Number of digits to generate (max: 9)
     */
    public static String generateNSecureRandomDigits(int numDigits) {
        if (numDigits > 9) {
            throw new IllegalArgumentException("Too many digits: (max: 9)");
        }
        int value = SECURE_RANDOM.nextInt((int) Math.pow(10, numDigits));
        return String.format("%0" + numDigits + "d", value);
    }

    /**
     * Generate a random long integer.
     */
    public static long generateSecureRandomLong() {
        return SECURE_RANDOM.nextLong() & Long.MAX_VALUE;
    }

    /**
     * Generate N secure random uppercase letters.
     * @param n Number of uppercase letters to generate
     * @return String of length n with character range [A-Z]
     */
    public static String generateNSecureRandomUppercaseLetters(int n) {
        StringBuilder randStrnBldr = new StringBuilder();
        for (int i = 0; i < n; i++) {
            randStrnBldr.append((char) (65 + SECURE_RANDOM.nextInt(26)));
        }
        return randStrnBldr.toString();
    }

    /**
     * Generate N secure random lowercase and uppercase letters and numbers.
     * @param n Number of lowercase and uppercase letters and numbers to generate
     * @return String of length n with character range [0-9A-Za-z]
     */
    public static String generateNSecureRandomLettersAndNumbers(int n) {
        StringBuilder randStrnBldr = new StringBuilder();
        for (int i = 0; i < n; i++) {
            char randChar = (char) (48 + SECURE_RANDOM.nextInt(75));
            if (( randChar >= 58 && randChar <= 64 ) || ( randChar >= 91 && randChar <= 96 )) {
                i--;
                continue;
            }
            randStrnBldr.append(randChar);
        }
        return randStrnBldr.toString();
    }

    /**
     * Generate N secure random lowercase letters and numbers.
     * @param n Number of lowercase letters and numbers to generate
     * @return String of length n with character range [0-9a-z]
     */
    public static String generateNSecureRandomLowercaseLettersAndNumbers(int n) {
        StringBuilder randStrnBldr = new StringBuilder();
        for (int i = 0; i < n; i++) {
            char randChar = (char) (48 + SECURE_RANDOM.nextInt(75));
            if ( randChar >= 58 && randChar <= 96 ) {
                i--;
                continue;
            }
            randStrnBldr.append(randChar);
        }
        return randStrnBldr.toString();
    }

}
