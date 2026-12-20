package com.easyjobfill.backend.util;

import org.json.JSONObject;

import javax.net.ssl.HttpsURLConnection;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Map;

/**
 * HTTP utilities
 */
public final class HttpUtils {
    private static final Logger LOGGER = new Logger(HttpUtils.class);
    private static final int HTTP_CONNECT_TIMEOUT_MS = 14000;
    private static final int HTTP_READ_TIMEOUT_MS = 16000;

    private enum RequestMethod {
        GET, POST, PUT, DELETE
    }

    public static class RequestResponse {
        private int responseCode;
        private String responseBody;

        public RequestResponse(int responseCode, String responseBody) {
            this.responseCode = responseCode;
            this.responseBody = responseBody;
        }

        public int getResponseCode() {
            return responseCode;
        }

        public String getResponseBody() {
            return responseBody;
        }
    }

    /**
     * Make a GET request. See {@link #makeRequestHelper(RequestMethod, String, Map, Object)}.
     */
    public static RequestResponse makeGetRequest(String url) throws IOException {
        return makeRequestWithJsonObjectRequestBody(RequestMethod.GET, url, null, null);
    }

    /**
     * Make a GET request. See {@link #makeRequestHelper(RequestMethod, String, Map, Object)}.
     */
    public static RequestResponse makeGetRequest(String url, Map<String, String> headers) throws IOException {
        return makeRequestWithJsonObjectRequestBody(RequestMethod.GET, url, headers, null);
    }

    /**
     * Make a PUT request. See {@link #makeRequestHelper(RequestMethod, String, Map, Object)}.
     */
    public static RequestResponse makePutRequest(String url) throws IOException {
        return makeRequestWithJsonObjectRequestBody(RequestMethod.PUT, url, null, null);
    }

    /**
     * Make a PUT request. See {@link #makeRequestHelper(RequestMethod, String, Map, Object)}.
     */
    public static RequestResponse makePutRequest(String url, Map<String, String> headers) throws IOException {
        return makeRequestWithJsonObjectRequestBody(RequestMethod.PUT, url, headers, null);
    }

    /**
     * Make a PUT request. See {@link #makeRequestHelper(RequestMethod, String, Map, Object)}.
     */
    public static RequestResponse makePutRequest(String url, String requestBodyString) throws IOException {
        return makeRequestWithStringRequestBody(RequestMethod.PUT, url, null, requestBodyString);
    }

    /**
     * Make a PUT request. See {@link #makeRequestHelper(RequestMethod, String, Map, Object)}.
     */
    public static RequestResponse makePutRequest(String url, JSONObject requestBodyJsonObject) throws IOException {
        return makeRequestWithJsonObjectRequestBody(RequestMethod.PUT, url, null, requestBodyJsonObject);
    }

    /**
     * Make a PUT request. See {@link #makeRequestHelper(RequestMethod, String, Map, Object)}.
     */
    public static RequestResponse makePutRequest(String url, Map<String, String> headers, JSONObject requestBodyJsonObject) throws IOException {
        return makeRequestWithJsonObjectRequestBody(RequestMethod.PUT, url, headers, requestBodyJsonObject);
    }

    /**
     * Make a POST request. See {@link #makeRequestHelper(RequestMethod, String, Map, Object)}.
     */
    public static RequestResponse makePostRequest(String url, String requestBodyString) throws IOException {
        return makeRequestWithStringRequestBody(RequestMethod.POST, url, null, requestBodyString);
    }

    /**
     * Make a POST request. See {@link #makeRequestHelper(RequestMethod, String, Map, Object)}.
     */
    public static RequestResponse makePostRequest(String url, JSONObject requestBodyJsonObject) throws IOException {
        return makeRequestWithJsonObjectRequestBody(RequestMethod.POST, url, null, requestBodyJsonObject);
    }

    /**
     * Make a POST request. See {@link #makeRequestHelper(RequestMethod, String, Map, Object)}.
     */
    public static RequestResponse makePostRequest(String url, Map<String, String> headers, String requestBodyString) throws IOException {
        return makeRequestWithStringRequestBody(RequestMethod.POST, url, headers, requestBodyString);
    }

    /**
     * Make a POST request. See {@link #makeRequestHelper(RequestMethod, String, Map, Object)}.
     */
    public static RequestResponse makePostRequest(String url, Map<String, String> headers, JSONObject requestBodyJsonObject) throws IOException {
        return makeRequestWithJsonObjectRequestBody(RequestMethod.POST, url, headers, requestBodyJsonObject);
    }

    /**
     * Make a request. See {@link #makeRequestHelper(RequestMethod, String, Map, Object)}.
     */
    private static RequestResponse makeRequestWithStringRequestBody(RequestMethod requestMethod, String url, Map<String, String> headers, String requestBodyString) throws IOException {
        return makeRequestHelper(requestMethod, url, headers, requestBodyString);
    }

    /**
     * Make a request with a JSON object body. See {@link #makeRequestHelper(RequestMethod, String, Map, Object)}.
     */
    private static RequestResponse makeRequestWithJsonObjectRequestBody(RequestMethod requestMethod, String url, Map<String, String> headers, JSONObject requestBodyJsonObject) throws IOException {
        return makeRequestHelper(requestMethod, url, headers, requestBodyJsonObject);
    }

    /**
     * Make a request. (Note: This should not be used directly by any other methods than
     * {@link #makeRequestWithStringRequestBody(RequestMethod, String, Map, String)} and
     * {@link #makeRequestWithJsonObjectRequestBody(RequestMethod, String, Map, JSONObject)}.)
     *
     * @param requestMethod The request method
     * @param url           The URL
     * @param headers       The headers
     * @param requestBody   The request body
     * @throws IOException If an I/O exception occurred with the HTTP request
     */
    private static RequestResponse makeRequestHelper(RequestMethod requestMethod, String url, Map<String, String> headers, Object requestBody) throws IOException {
        URL urlObje = new URL(url);
        HttpURLConnection conn = null;
        // Must check if an HttpsURLConnection is returned because if the URL begins with
        // "http://", it will return a HttpURLConnection.
        try {
            conn = (HttpsURLConnection) urlObje.openConnection();
        } catch (ClassCastException e) {
            conn = (HttpURLConnection) urlObje.openConnection();
        }
        // Set configurations
        conn.setRequestMethod(requestMethod.toString());
        conn.setConnectTimeout(HTTP_CONNECT_TIMEOUT_MS);
        conn.setReadTimeout(HTTP_READ_TIMEOUT_MS);
        if (requestMethod == RequestMethod.POST) {
            conn.setDoOutput(true);
        }
        // Set up SSL
        if (conn instanceof HttpsURLConnection) {
            HttpsURLConnection httpsUrlConn = ((HttpsURLConnection) conn);
        }
        // Add headers
        conn.setRequestProperty("User-Agent", "Mozilla/5.0");
        conn.setRequestProperty("Accept", "application/json");
        if (requestMethod == RequestMethod.POST && requestBody != null) {
            conn.setRequestProperty("Content-Type", "application/json");
        }
        if (headers != null) {
            for (Map.Entry<String, String> entry : headers.entrySet()) {
                conn.setRequestProperty(entry.getKey(), entry.getValue());
            }
        }
        // Add request body
        if (requestMethod == RequestMethod.POST && requestBody != null) {
            try (OutputStream os = conn.getOutputStream()) {
                byte[] input = requestBody.toString().getBytes(StandardCharsets.UTF_8);
                os.write(input, 0, input.length);
            }
        }
        // Add request options
        //conn.setUseCaches(false);
        // Make request
        int respCode = conn.getResponseCode();
        BufferedReader bufferedReader = null;
        // Anything less than 100 or greater than 399 will provide the output in an error stream.
        if (100 <= conn.getResponseCode() && conn.getResponseCode() <= 399) {
            bufferedReader = new BufferedReader(new InputStreamReader(conn.getInputStream()));
        } else {
            // Even if the request response code is outside the 100 - 399 range, it may still provide the output in
            // an input stream, for example, like when the response code is 415 (unsupported media type).
            InputStream connInputStream = conn.getErrorStream();
            if (connInputStream == null) {
                connInputStream = conn.getInputStream();
            }
            bufferedReader = new BufferedReader(new InputStreamReader(connInputStream));
        }
        String inputLine;
        // StringBuffer is thread-safe, whereas StringBuilder is not. So it's better to use StringBuffer here.
        StringBuffer response = new StringBuffer();
        while ((inputLine = bufferedReader.readLine()) != null) {
            response.append(inputLine);
        }
        bufferedReader.close();
        String respStrn = response.toString().trim();
        return new RequestResponse(respCode, respStrn);
    }

}
