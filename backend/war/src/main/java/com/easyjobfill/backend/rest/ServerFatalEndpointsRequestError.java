package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.util.StringUtils;
import org.json.JSONObject;

/**
 * A server fatal endpoints request error
 */
public class ServerFatalEndpointsRequestError implements EndpointsRequestError {

    public enum TYPE implements BaseType {
        /*
        Errors resulting from general operations
         */

        /** An error caused by performing an operation on an illegal state of database or server information */
        ILLEGAL_STATE(100),

        /*
        Errors resulting from data manipulation
         */

        /** An error caused by an thrown exception for database transaction */
        DATABASE_TRANSACTION(120),

        /*
        Errors resulting from networking
         */

        /** An error caused by a failed third party network action (e.g. sending an email) */
        ACTION_FAILED(130),

        /*
        Errors resulting from data management
         */

        HTTP_REQUEST_DATA_PROCESSING(140),
        INVALID_RESOURCE(141);

        private final int mCode;

        TYPE(int code) {
            mCode = code;
        }

        public int getCode() {
            return mCode;
        }
    }

    private TYPE mType;
    private String mMessage;

    /**
     * Construct a ServerFatalEndpointsRequestError.
     */
    public ServerFatalEndpointsRequestError(TYPE type) {
        mType = type;
    }

    /**
     * Construct a ServerFatalEndpointsRequestError with a message.
     */
    public ServerFatalEndpointsRequestError(TYPE type, String message, Object... messageArguments) {
        mType = type;
        mMessage = StringUtils.FormatUtils.formatParameterString(message, messageArguments);
    }

    @Override
    public void addPostMessageArguments(Object... messageArguments) {
        mMessage = StringUtils.FormatUtils.formatParameterString(mMessage, "\\{P\\}", messageArguments);
    }

    @Override
    public BaseType getType() {
        return mType;
    }

    @Override
    public int getCode() {
        return mType.mCode;
    }

    @Override
    public String getMessage() {
        return mMessage;
    }

    @Override
    public JSONObject toJsonObject() {
        JSONObject jsonObje = new JSONObject();
        jsonObje.put("code", mType.getCode());
        jsonObje.put("category", ServerFatalEndpointsRequestError.class.getSimpleName());
        jsonObje.put("type", mType.toString());
        jsonObje.put("message", mMessage);
        return jsonObje;
    }

}
