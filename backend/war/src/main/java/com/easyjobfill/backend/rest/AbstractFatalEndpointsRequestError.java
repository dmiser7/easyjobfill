package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.util.StringUtils;
import org.json.JSONObject;

/**
 * An abstract fatal endpoints error
 *
 * This is the base endpoints fatal error class used by the client after the response JSON has been parsed to a
 * CommonResponseBody containing one of the two fatal endpoints BaseRequestError subclasses, ClientFatalEndpointsRequestError and
 * ServerFatalEndpointsRequestError. It is used as a replacement for classes ClientFatalEndpointsRequestError and
 * ServerFatalEndpointsRequestError as they are not included in the commons library for security reasons.
 */
public class AbstractFatalEndpointsRequestError implements EndpointsRequestError {
    private String mType;
    private int mCode;
    private String mMessage;

    public AbstractFatalEndpointsRequestError(String type, int code, String message) {
        mType = type;
        mCode = code;
        mMessage = message;
    }

    @Override
    public void addPostMessageArguments(Object... messageArguments) {
        mMessage = StringUtils.FormatUtils.formatParameterString(mMessage, "\\{P\\}", messageArguments);
    }

    @Override
    public BaseType getType() {
        return null;
    }

    public String getTypeString() {
        return mType;
    }

    @Override
    public int getCode() {
        return mCode;
    }

    @Override
    public String getMessage() {
        return mMessage;
    }

    @Override
    public JSONObject toJsonObject() {
        // This class is never used to create an endpoint request error.
        return null;
    }

    /**
     * Parse a JSON object to a AbstractFatalEndpointsRequestError.
     */
    public static AbstractFatalEndpointsRequestError fromJson(JSONObject jsonObject) {
        String type = null;
        int code = 0;
        String message = null;

        if (jsonObject.has("type")) {
            type = jsonObject.getString("type");
        }
        if (jsonObject.has("code")) {
            code = jsonObject.getInt("code");
        }
        if (jsonObject.has("message")) {
            message = jsonObject.getString("message");
        }
        return new AbstractFatalEndpointsRequestError(type, code, message);
    }

}
