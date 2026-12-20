package com.easyjobfill.backend.rest;

import org.json.JSONObject;

/**
 * An endpoints request error
 */
public interface EndpointsRequestError extends BaseRequestError {

    void addPostMessageArguments(Object... messageArguments);
    int getCode();
    JSONObject toJsonObject();

}
