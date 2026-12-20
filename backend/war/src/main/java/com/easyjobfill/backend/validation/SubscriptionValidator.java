package com.easyjobfill.backend.validation;

import com.easyjobfill.backend.model.Subscription;

import java.math.BigDecimal;
import java.util.ArrayList;

/**
 * Subscription validator
 */
public class SubscriptionValidator {

    public static class Error implements ValidationError {
        
        public enum Type implements ValidationErrorType {
            TYPE_NULL_OR_EMPTY(GROUP.TYPE, "empty."),
            PAYMENT_METHOD_NULL_OR_EMPTY(GROUP.PAYMENT_METHOD, "empty."),
            AMOUNT_PAID_NULL_OR_EMPTY(GROUP.AMOUNT_PAID, "empty.");

            public enum GROUP implements ValidationErrorGroup {
                TYPE, PAYMENT_METHOD, AMOUNT_PAID;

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
                case TYPE:
                    groupName = "Type";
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
    public static ArrayList<Error> validate(Subscription message) {
        return validate(message, null);
    }

    /**
     * Validate selected properties.
     */
    public static ArrayList<Error> validate(Subscription subscription, Error.Type.GROUP[] validationGroups) {
        ArrayList<Error> errs = new ArrayList<>(3);

        if (validationGroups == null) {
            errs.addAll(validateType(subscription.getType()));
            errs.addAll(validatePaymentMethod(subscription.getPaymentMethod()));
            errs.addAll(validateAmountPaid(subscription.getAmountPaid()));
        } else {
            for (Error.Type.GROUP group : validationGroups) {
                switch (group) {
                    case TYPE:
                        errs.addAll(validateType(subscription.getType()));
                        break;
                    case PAYMENT_METHOD:
                        errs.addAll(validatePaymentMethod(subscription.getPaymentMethod()));
                        break;
                    case AMOUNT_PAID:
                        errs.addAll(validateAmountPaid(subscription.getAmountPaid()));
                        break;
                }
            }
        }
        return errs;
    }

    public static ArrayList<Error> validateType(Subscription.Type type) {
        ArrayList<Error> errs = new ArrayList<>(1);

        if (type == null) {
            errs.add(new Error(Error.Type.TYPE_NULL_OR_EMPTY));
        }
        return errs;
    }

    public static ArrayList<Error> validatePaymentMethod(Subscription.PaymentMethod paymentMethod) {
        ArrayList<Error> errs = new ArrayList<>(1);

        if (paymentMethod == null) {
            errs.add(new Error(Error.Type.PAYMENT_METHOD_NULL_OR_EMPTY));
        }
        return errs;
    }

    public static ArrayList<Error> validateAmountPaid(BigDecimal amountPaid) {
        ArrayList<Error> errs = new ArrayList<>(1);

        if (amountPaid == null) {
            errs.add(new Error(Error.Type.AMOUNT_PAID_NULL_OR_EMPTY));
        }
        return errs;
    }

}
