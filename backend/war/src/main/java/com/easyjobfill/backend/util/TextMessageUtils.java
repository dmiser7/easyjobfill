package com.easyjobfill.backend.util;

import com.nexmo.client.NexmoClient;
import com.nexmo.client.NexmoClientException;
import com.nexmo.client.sms.SmsSubmissionResponse;
import com.nexmo.client.sms.messages.TextMessage;
import com.easyjobfill.backend.base.BackendConstants;

import java.io.IOException;

/**
 * Text message utilities
 */
public class TextMessageUtils {

    /**
     * Send a text message. (Note: This method relies on the Nexmo messaging service.)
     * @param phoneNumber Phone number of recipient
     * @param message Message to send
     * @throws IOException if an error occurs contacting the Nexmo API
     * @throws NexmoClientException if an error is returned by the server
     */
    public static void sendSMSMessage(String phoneNumber, String message) throws IOException, NexmoClientException {
        NexmoClient client = NexmoClient.builder()
                .apiKey(BackendConstants.SecureData.NEXMO_API_KEY)
                .apiSecret(BackendConstants.SecureData.NEXMO_API_SECRET)
                .build();

        TextMessage textMesg = new TextMessage(BackendConstants.SecureData.NEXMO_PHONE_NUMBER, phoneNumber, message);

        SmsSubmissionResponse response = client.getSmsClient().submitMessage(textMesg);
        //if (response.getMessages().get(0).getStatus() == MessageStatus.OK) {
        //    LOGGER.info("Message sent successfully.");
        //} else {
        //    LOGGER.error("Message failed with error: " + response.getMessages().get(0).getErrorText());
        //}
    }

}
