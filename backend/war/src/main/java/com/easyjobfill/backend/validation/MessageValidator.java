package com.easyjobfill.backend.validation;

import com.easyjobfill.backend.model.Message;
import com.easyjobfill.backend.model.User;

import java.io.UnsupportedEncodingException;
import java.util.ArrayList;

/**
 * Message validator
 */
public class MessageValidator {

    public static class Error implements ValidationError {
        
        public enum Type implements ValidationErrorType {
            MESSAGE_TEXT_NULL_OR_EMPTY(GROUP.MESSAGE_TEXT, "empty."),
            MESSAGE_TEXT_INVALID(GROUP.MESSAGE_TEXT, "contains invalid characters."),
            MESSAGE_TEXT_TOO_SHORT(GROUP.MESSAGE_TEXT, "too short (minimum %s characters)."),
            MESSAGE_TEXT_TOO_LONG(GROUP.MESSAGE_TEXT, "too long (maximum %s characters)."),
            SEND_FROM_USER_NOT_SET(GROUP.SEND_FROM_USER, "not set."),
            SEND_FROM_USER_ID_NOT_SET(GROUP.SEND_FROM_USER, "not set."),
            SEND_TO_USER_NOT_SET(GROUP.SEND_TO_USER, "not set."),
            SEND_TO_USER_ID_NOT_SET(GROUP.SEND_TO_USER, "not set.");

            public enum GROUP implements ValidationErrorGroup {
                MESSAGE_TEXT, SEND_FROM_USER, SEND_TO_USER;

                @Override
                public String toString() {
                    String str = super.toString().toLowerCase().replaceAll("_", " ");
                    return str.substring(0, 1).toUpperCase() + str.substring(1);
                }
            }

            private GROUP group;
            private String baseDescription;

            Type(GROUP group, String baseDescription) {
                this.group = group;
                this.baseDescription = baseDescription;
            }

            public GROUP getGroup() { return group; }
            public String getBaseDescription() { return baseDescription; }
            public void setDescription(String description) { baseDescription = description; }
        }

        private Type type;
        private String description;

        public Error(Type type, Object... descriptionArgs) {
            this.type = type;
            if (descriptionArgs.length == 0) {
                description = this.type.getBaseDescription();
            } else {
                description = String.format(this.type.getBaseDescription(), descriptionArgs);
            }
        }

        @Override
        public Type getType() {
            return type;
        }

        @Override
        public String toString() {
            // Alter some group names to be more user-friendly as this string is used in application messages.
            String groupName;

            switch (type.getGroup()) {
                case MESSAGE_TEXT:
                    groupName = "Message Text";
                    break;
                case SEND_FROM_USER:
                    groupName = "Send from user";
                    break;
                case SEND_TO_USER:
                    groupName = "Send to user";
                    break;
                default:
                    groupName = type.getGroup().toString();
                    break;
            }
            return groupName + " " + description;
        }
    }

    /**
     * Validate all properties.
     */
    public static ArrayList<Error> validate(Message message) {
        return validate(message, null);
    }

    /**
     * Validate selected properties.
     */
    public static ArrayList<Error> validate(Message message, Error.Type.GROUP[] validationGroups) {
        ArrayList<Error> errs = new ArrayList<>(2);

        if (validationGroups == null) {
            errs.addAll(validateMessageText(message.getMessageText()));
            errs.addAll(validateSendToUser(message.getSentToUser()));
        } else {
            for (Error.Type.GROUP group : validationGroups) {
                switch (group) {
                    case MESSAGE_TEXT:
                        errs.addAll(validateMessageText(message.getMessageText()));
                        break;
                    case SEND_TO_USER:
                        errs.addAll(validateSendToUser(message.getSentToUser()));
                        break;
                }
            }
        }
        return errs;
    }

    public static ArrayList<Error> validateMessageText(String messageText) {
        ArrayList<Error> errs = new ArrayList<>(5);

        if (messageText == null || messageText.equals("")) {
            errs.add(new Error(Error.Type.MESSAGE_TEXT_NULL_OR_EMPTY));
        } else {
            // Check if all characters are UTF-8 characters.
            try {
                messageText.getBytes("UTF-8");
            } catch (UnsupportedEncodingException e) {
                errs.add(new Error(Error.Type.MESSAGE_TEXT_INVALID));
                return errs;
            }
            String messageTextFrmtd = messageText.trim();
            if (messageTextFrmtd.length() < 1) {
                errs.add(new Error(Error.Type.MESSAGE_TEXT_TOO_SHORT, 1));
            } else if (messageTextFrmtd.length() > 30000) {
                errs.add(new Error(Error.Type.MESSAGE_TEXT_TOO_LONG, 30000));
            }
        }
        return errs;
    }

    public static ArrayList<Error> validateSendFromUser(User sendFromUser) {
        ArrayList<Error> errs = new ArrayList<>(2);

        if (sendFromUser == null) {
            errs.add(new Error(Error.Type.SEND_FROM_USER_NOT_SET));
        } else if (sendFromUser.getId() == 0) {
            errs.add(new Error(Error.Type.SEND_FROM_USER_ID_NOT_SET));
        }
        return errs;
    }

    public static ArrayList<Error> validateSendToUser(User sendToUser) {
        ArrayList<Error> errs = new ArrayList<>(2);

        if (sendToUser == null) {
            errs.add(new Error(Error.Type.SEND_TO_USER_NOT_SET));
        } else if (sendToUser.getId() == 0) {
            errs.add(new Error(Error.Type.SEND_TO_USER_ID_NOT_SET));
        }
        return errs;
    }

}
