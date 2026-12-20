package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.util.StringUtils;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * A client general endpoints request error
 */
public class ClientGeneralEndpointsRequestError implements EndpointsRequestError {

    public enum TYPE implements BaseType {
        // Errors resulting from authentication

        INVALID_CREDENTIALS(300),
        NOT_VERIFIED(301),

        // Errors resulting from resource verification

        EXPIRED(310),
        LIMIT_REACHED(311),
        DATA_ALLOWANCE_EXCEEDED(312),

        // Errors resulting from resource access

        UNAUTHORIZED(320),
        NOT_FOUND(321),
        DOES_NOT_EXIST(322),

        // Errors resulting from invalid resource data

        INVALID_PARAMETERS(330),
        INVALID_RESOURCE(331),

        // Errors resulting from resource alteration

        ALREADY_EXISTS(340),
        ALREADY_COMPLETED(341),
        NOT_ALLOWED(342),

        // Errors resulting from breaking regulations

        APPLICATION_VERSION_TOO_OLD(350),
        MINIMUM_INTERVAL_NOT_ELAPSED(351);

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
    private Object mRequestData;

    /**
     * Construct a ClientGeneralEndpointsRequestError.
     * @param type The type
     * @param message The message
     * @param messageArguments If the message is null
     */
    public ClientGeneralEndpointsRequestError(TYPE type, String message, Object... messageArguments) {
        if (message == null) {
            throw new IllegalArgumentException("A ClientGeneralEndpointsRequestError message cannot be null.");
        }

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

    public Object getRequestData() {
        return mRequestData;
    }

    public void setRequestData(Object json) {
        if (!(json instanceof JSONObject) && !(json instanceof JSONArray)) {
            throw new IllegalArgumentException("The JSON is not an instance of JSONObject or JSONArray.");
        }
        mRequestData = json;
    }

    @Override
    public JSONObject toJsonObject() {
        JSONObject jsonObje = new JSONObject();
        jsonObje.put("code", mType.mCode);
        jsonObje.put("category", ClientGeneralEndpointsRequestError.class.getSimpleName());
        jsonObje.put("type", mType.toString());
        jsonObje.put("message", mMessage);
        jsonObje.put("data", mRequestData);
        return jsonObje;
    }

    /**
     * Parse a JSON object to a ClientGeneralEndpointsRequestError.
     * @throws JSONException If the JSON does not contain one or more of the required keys
     * @throws IllegalArgumentException If the value for key "type" does not match a
     *                                  ClientGeneralEndpointsRequestError.TYPE enum type.
     */
    public static ClientGeneralEndpointsRequestError fromJsonObject(JSONObject jsonObject) throws JSONException,
            IllegalArgumentException {
        ClientGeneralEndpointsRequestError clientGenrEndpReqsError = new ClientGeneralEndpointsRequestError(
                TYPE.valueOf(jsonObject.getString("type")), jsonObject.getString("message"));
        if (jsonObject.has("data")) {
            clientGenrEndpReqsError.mRequestData = jsonObject.get("data");
        }
        return clientGenrEndpReqsError;
    }

}
