package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.util.SerializeUtils;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.Arrays;

/**
 * A common response body
 * <p><p>
 * This class is used by all endpoints classes to return a {@link ClientEndpointsRequestNotice}, {@link
 * EndpointsRequestError} or {@link ServerInputRequest} and/or an array of values and subordinate JSON.
 */
public class CommonResponseBody {
    /**
     * The client endpoints request notice
     */
    private ClientEndpointsRequestNotice mClientEndpointsRequestNotice;
    /**
     * The endpoints request error
     */
    private EndpointsRequestError mEndpointsRequestError;
    /**
     * The server input request
     */
    private ServerInputRequest mServerInputRequest;

    /**
     * An array of values
     */
    private Object[] mValues;

    /**
     * A subresult
     * <p><p>
     * This data is for server use only.
     */
    private Subresult mSubresult;

    /**
     * Construct a CommonResponseBody for internal use. A CommonResponseBody is not returned for a request using this
     * constructor.
     */
    public CommonResponseBody() { }

    /**
     * Construct a CommonResponseBody for a {@link ClientEndpointsRequestNotice}.
     */
    public CommonResponseBody(ClientEndpointsRequestNotice clientEndpointsRequestNotice) {
        mClientEndpointsRequestNotice = clientEndpointsRequestNotice;
    }

    /**
     * Construct a CommonResponseBody for a {@link ClientEndpointsRequestNotice} and array of values.
     */
    public CommonResponseBody(ClientEndpointsRequestNotice clientEndpointsRequestNotice, Object[] values) {
        mClientEndpointsRequestNotice = clientEndpointsRequestNotice;
        mValues = values;
    }

    /**
     * Construct a CommonResponseBody for an {@link EndpointsRequestError}.
     */
    public CommonResponseBody(EndpointsRequestError endpointsRequestError) {
        mEndpointsRequestError = endpointsRequestError;
    }

    /**
     * Construct a CommonResponseBody for an {@link ServerInputRequest}.
     */
    public CommonResponseBody(ServerInputRequest serverInputRequest) {
        mServerInputRequest = serverInputRequest;
    }

    /**
     * Construct a CommonResponseBody for an array of values.
     */
    public CommonResponseBody(Object[] values) {
        mValues = values;
    }

    /**
     * Construct a CommonResponseBody for a {@link Subresult}.
     */
    public CommonResponseBody(Subresult subresult) {
        mSubresult = subresult;
    }

    /**
     * Format the CommonResponseBody to a JSON object.
     */
    public JSONObject toJson() {
        JSONObject jsonObje = new JSONObject();
        if (mClientEndpointsRequestNotice != null) {
            jsonObje.put("notice", mClientEndpointsRequestNotice.toJsonObject());
        } else if (mEndpointsRequestError != null) {
            jsonObje.put("error", mEndpointsRequestError.toJsonObject());
        } else if (mServerInputRequest != null) {
            jsonObje.put("inputRequest", mServerInputRequest.toJsonObject());
        }

        if (mValues != null) {
            jsonObje.put("values", Arrays.asList(mValues));
        }
        return jsonObje;
    }

    /**
     * Parse a CommonResponseBody from a JSON object.
     * @param responseJsonObject The JSON object parse a CommonResponseBody from
     * @return A CommonResponseBody constructed with a {@link ClientEndpointsRequestNotice},
     *         {@link EndpointsRequestError} or {@link ServerInputRequest} and/or an array of values based on the JSON
     *         object or nothing if the JSON object does not contain any of the correct keys.
     */
    public static CommonResponseBody fromJson(JSONObject responseJsonObject) {
        CommonResponseBody commRespBody = new CommonResponseBody();
        if (responseJsonObject.has("notice")) {
            commRespBody.mClientEndpointsRequestNotice = ClientEndpointsRequestNotice.fromJsonObject(
                    responseJsonObject.getJSONObject("notice"));
        } else if (responseJsonObject.has("error")) {
            JSONObject errorJsonObje = responseJsonObject.getJSONObject("error");
            try {
                commRespBody.mEndpointsRequestError = ClientGeneralEndpointsRequestError.fromJsonObject(
                        errorJsonObje);
            } catch (JSONException | IllegalArgumentException e) {
                // Otherwise, it is a client or server fatal Endpoints request error.
                commRespBody.mEndpointsRequestError = AbstractFatalEndpointsRequestError.fromJson(errorJsonObje);
            }
        } else if (responseJsonObject.has("inputRequest")) {
            commRespBody.mServerInputRequest = ServerInputRequest.fromJsonObject(responseJsonObject.getJSONObject(
                    "inputRequest"));
        }

        if (responseJsonObject.has("values")) {
            JSONArray valuesJsonArray = responseJsonObject.getJSONArray("values");
            commRespBody.mValues = new Object[valuesJsonArray.length()];
            for (int i = 0; i < valuesJsonArray.length(); i++) {
                commRespBody.mValues[i] = valuesJsonArray.get(i);
            }
        }
        return commRespBody;
    }

    public void addPostMessageArguments(Object... messageArguments) {
        if (mClientEndpointsRequestNotice != null) {
            mClientEndpointsRequestNotice.addPostMessageArguments(messageArguments);
        } else if (mEndpointsRequestError != null) {
            mEndpointsRequestError.addPostMessageArguments(messageArguments);
        }
    }

    public ClientEndpointsRequestNotice getClientEndpointsRequestNotice() {
        return mClientEndpointsRequestNotice;
    }

    public EndpointsRequestError getEndpointsRequestError() {
        return mEndpointsRequestError;
    }

    public ServerInputRequest getServerInputRequest() {
        return mServerInputRequest;
    }

    public Object[] getValues() {
        return mValues;
    }

    public Subresult getSubresult() {
        return mSubresult;
    }

    @Override
    public String toString() {
        return SerializeUtils.serialize(this);
    }

    /**
     * A subresult
     */
    public static class Subresult {
        private Object mData;

        public Subresult(Object data) {
            mData = data;
        }

        public Object getData() {
            return mData;
        }

    }

}
