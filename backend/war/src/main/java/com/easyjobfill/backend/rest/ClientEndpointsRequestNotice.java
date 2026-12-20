package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.util.StringUtils;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * A client endpoints request notice
 */
public class ClientEndpointsRequestNotice {

    public enum TYPE {
        // Notices resulting from state-sensitive operations

        STATUS_CHANGED(),
        NO_LONGER_EXISTS(),
    }

    private TYPE mType;
    private String mMessage;

    /**
     * Construct a ClientEndpointsRequestNotice.
     */
    public ClientEndpointsRequestNotice(TYPE type) {
        mType = type;
    }

    /**
     * Construct a ClientEndpointsRequestNotice with a message.
     */
    public ClientEndpointsRequestNotice(TYPE type, String message, Object... messageArguments) {
        mType = type;
        mMessage = StringUtils.FormatUtils.formatParameterString(message, messageArguments);
    }

    public void addPostMessageArguments(Object... messageArguments) {
        mMessage = StringUtils.FormatUtils.formatParameterString(mMessage, "\\{P\\}", messageArguments);
    }

    public TYPE getType() {
        return mType;
    }

    public String getMessage() {
        return mMessage;
    }

    public JSONObject toJsonObject() {
        JSONObject jsonObje = new JSONObject();
        jsonObje.put("type", mType.toString());
        if (mMessage != null) {
            jsonObje.put("message", mMessage);
        }
        return jsonObje;
    }

    /**
     * Parse a JSON object to a ClientEndpointsRequestNotice.
     * @throws JSONException If the JSON does not contain key "type"
     * @throws IllegalArgumentException If the value for key "type" does not match a ClientEndpointsRequestNotice.TYPE
     *                                  enum type.
     */
    public static ClientEndpointsRequestNotice fromJsonObject(JSONObject jsonObject) throws JSONException,
            IllegalArgumentException {
        String type = jsonObject.getString("type");
        String mesg = jsonObject.has("message") ? jsonObject.getString("message") : null;
        return new ClientEndpointsRequestNotice(TYPE.valueOf(type), mesg);
    }

}
