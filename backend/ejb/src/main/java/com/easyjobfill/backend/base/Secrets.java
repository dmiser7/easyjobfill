package com.easyjobfill.backend.base;

/**
 * Reads secret values (API keys, passwords) from environment variables so they
 * are never stored in source control. See SECRETS.md in the repository root
 * for the list of variables the backend needs.
 */
public final class Secrets {

    private Secrets() {
    }

    public static String get(String name) {
        String value = System.getenv(name);
        if (value == null || value.isEmpty()) {
            value = System.getProperty(name);
        }
        if (value == null || value.isEmpty()) {
            System.err.println("[easyJOBFILL] Missing secret: environment variable " + name + " is not set.");
            return "";
        }
        return value;
    }
}
