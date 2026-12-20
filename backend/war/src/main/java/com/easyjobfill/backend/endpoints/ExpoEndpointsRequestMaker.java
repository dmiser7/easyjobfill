package com.easyjobfill.backend.endpoints;

import com.easyjobfill.backend.util.HttpUtils;
import org.json.JSONObject;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

/**
 * The request maker the Expo's endpoints.
 */
public class ExpoEndpointsRequestMaker {
    private static String EXPO_PUSH_NOTIFICATIONS_URL = "https://exp.host/--/api/v2/push/send";
//    private static String EXPO_PUSH_NOTIFICATIONS_URL = "https://fcm.googleapis.com/fcm/send";

    public static void makeSendPushNotificationRequest(String expoPushNotificationsToken, String title, String message, JSONObject data) throws IOException {
        Map<String, String> headersMap = new HashMap<>();
        headersMap.put("Accept", "application/json");
        headersMap.put("Accept-encoding", "gzip, deflate");
        headersMap.put("Content-Type", "application/json");
        JSONObject reqsBodyJsonObje = new JSONObject();
        reqsBodyJsonObje.put("to", expoPushNotificationsToken);
        reqsBodyJsonObje.put("sound", "default");
        reqsBodyJsonObje.put("title", title);
        reqsBodyJsonObje.put("body", message);
        if (data != null) {
            reqsBodyJsonObje.put("data", data);
        }
        HttpUtils.makePostRequest(EXPO_PUSH_NOTIFICATIONS_URL, headersMap, reqsBodyJsonObje);
    }

}
