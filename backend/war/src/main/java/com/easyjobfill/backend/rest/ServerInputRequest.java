package com.easyjobfill.backend.rest;

import org.json.JSONObject;

/**
 * A server input request
 */
public class ServerInputRequest {

    public enum TextInputType {
        SINGLE_TEXT_INPUT(1),
        DUAL_TEXT_INPUT(2);

        private final int mCode;

        TextInputType(int code) {
            mCode = code;
        }

        public static TextInputType fromCode(int code) {
            switch (code) {
                case 1:
                    return SINGLE_TEXT_INPUT;
                case 2:
                    return DUAL_TEXT_INPUT;
            }
            return null;
        }

        public int getCode() { return mCode; }

        @Override
        public String toString() {
            return super.toString().toLowerCase().replaceAll("_", "");
        }
    }

    private TextInputType mTextInputType;
    private String mMessage;

    public ServerInputRequest(TextInputType type) {
        mTextInputType = type;
    }

    public ServerInputRequest(TextInputType type, String message) {
        mTextInputType = type;
        mMessage = message;
    }

    public JSONObject toJsonObject() {
        JSONObject jsonObje = new JSONObject();
        jsonObje.put("type", mTextInputType.getCode());
        if (mMessage != null) {
            jsonObje.put("message", mMessage);
        }
        return jsonObje;
    }

    public static ServerInputRequest fromJsonObject(JSONObject jsonObje) {
        return new ServerInputRequest(TextInputType.fromCode(jsonObje.getInt("type")),
                jsonObje.has("message") ? jsonObje.getString("message") : null);
    }

    public TextInputType getType() {
        return mTextInputType;
    }

    public String getMessage() {
        return mMessage;
    }

}
