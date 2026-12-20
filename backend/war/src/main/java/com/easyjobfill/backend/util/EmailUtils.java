package com.easyjobfill.backend.util;

import com.easyjobfill.backend.base.BackendConstants;

import javax.mail.*;
import javax.mail.internet.InternetAddress;
import javax.mail.internet.MimeMessage;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.util.List;
import java.util.Properties;
import java.util.function.Consumer;

public class EmailUtils {

    /**
     * See {@link #sendEmail(String, List, String, String)}.
     */
    public static void sendEmail(String toEmailAddress, String subject, String message) throws MessagingException {
        EmailUtils.sendEmail(toEmailAddress, null, subject, message, false);
    }

    /**
     * Send an email in plain text format by default.
     * @param toEmailAddress The email address of the person to send to
     * @param subject The email subject
     * @param message The email message
     * @throws MessagingException If the message could not be created or failed to send
     */
    public static void sendEmail(String toEmailAddress, List<String> bccEmailAddresses, String subject, String message) throws MessagingException {
        EmailUtils.sendEmail(toEmailAddress, bccEmailAddresses, subject, message, false);
    }

    /**
     * See {@link #sendEmail(String, List, String, File, String...)}.
     */
    public static void sendEmail(String toEmailAddress, String subject, File htmlFile, String... replaceParameters) throws MessagingException, IOException {
        sendEmail(toEmailAddress, null, subject, htmlFile, replaceParameters);
    }

    /**
     * Send an email in using an HTML file.
     * @param toEmailAddress The email address of the person to send to
     * @param bccEmailAddresses The email address of the second person to send to
     * @param subject The email subject
     * @param htmlFile The HTML file
     * @param replaceParameters The parameters to replace "{{textParameter}}" occurrences in the HTML file.
     * @throws MessagingException If the message could not be created or failed to send
     */
    public static void sendEmail(String toEmailAddress, List<String> bccEmailAddresses, String subject, File htmlFile, String... replaceParameters) throws MessagingException, IOException {
        StringBuilder strnBuilder = new StringBuilder();
        Files.lines(htmlFile.toPath()).forEachOrdered(new Consumer<String>() {
            @Override
            public void accept(String s) {
                strnBuilder.append(s);
            }
        });
        String fileContent = strnBuilder.toString();
        if (replaceParameters != null) {
            for (String replaceParam : replaceParameters) {
                fileContent = fileContent.replaceFirst("[{]{2}textParameter[}]{2}", replaceParam);
            }
        }
        // Do not close the <html> tag here as it may not be closed in the HTML file.
        boolean isHtmlFile = fileContent.contains("<html") || fileContent.contains("<head>") || fileContent.contains("<body>");
        EmailUtils.sendEmail(toEmailAddress, bccEmailAddresses, subject, fileContent, isHtmlFile);
    }

    /**
     * Send an email.
     * @param toEmailAddress The email address of the person to send to
     * @param bccEmailAddresses The email address of the person to bcc to
     * @param subject The email subject
     * @param message The email message
     * @param isMessageInHtmlFormat Whether the message is in HTML format
     * @throws MessagingException If the message could not be created or failed to send
     */
    public static void sendEmail(String toEmailAddress, List<String> bccEmailAddresses, String subject, String message, boolean isMessageInHtmlFormat) throws MessagingException {
        Properties props = new Properties();
        props.put("mail.smtp.host", BackendConstants.SecureData.NotificationsEmail.EMAIL_HOST);
        props.put("mail.smtp.port", BackendConstants.SecureData.NotificationsEmail.EMAIL_PORT);
        props.put("mail.smtp.auth", "true");
        props.put("mail.smtp.starttls.enable", "true");
        //props.put("mail.smtp.ssl.trust", "*");

        Session sess = Session.getInstance(props,
                new javax.mail.Authenticator() {
                    protected PasswordAuthentication getPasswordAuthentication() {
                        return new PasswordAuthentication(BackendConstants.SecureData.NotificationsEmail.EMAIL_USER_NAME,
                                BackendConstants.SecureData.NotificationsEmail.EMAIL_USER_PASSWORD);
                    }
                });
        sess.setDebug(false);

        MimeMessage mimeMesg = new MimeMessage(sess);
        mimeMesg.setFrom(new InternetAddress(BackendConstants.SecureData.NotificationsEmail.EMAIL_USER_NAME));
        // Note: If a null email address gets added for .TO or .BCC, an Exception will be thrown and the email will
        //       fail to send.
        if (toEmailAddress != null) {
            mimeMesg.addRecipient(Message.RecipientType.TO, new InternetAddress(toEmailAddress));
        }
        if (bccEmailAddresses != null) {
            for (String bccEmailAddr : bccEmailAddresses) {
                if (bccEmailAddr != null) {
                    mimeMesg.addRecipient(Message.RecipientType.BCC, new InternetAddress(bccEmailAddr));
                }
            }
        }
        mimeMesg.setSubject(subject);
        if (isMessageInHtmlFormat) {
            mimeMesg.setContent(message, "text/html; charset=utf-8");
        } else {
            mimeMesg.setText(message, "utf-8");
        }
        Transport.send(mimeMesg);
    }

}
