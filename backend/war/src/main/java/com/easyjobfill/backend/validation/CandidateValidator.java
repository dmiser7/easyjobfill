package com.easyjobfill.backend.validation;

import com.easyjobfill.backend.model.Candidate;
import com.easyjobfill.backend.util.Countries;
import org.apache.commons.validator.routines.EmailValidator;

import java.util.ArrayList;
import java.util.Date;

/**
 * Candidate properties validator
 */
public class CandidateValidator {

    public static class Error implements ValidationError {
        
        public enum Type implements ValidationErrorType {
            FIRST_NAME_NULL_OR_EMPTY(GROUP.FIRST_NAME, "empty."),
            FIRST_NAME_TOO_SHORT(GROUP.FIRST_NAME, "too short (minimum 2 characters)."),
            FIRST_NAME_TOO_LONG(GROUP.FIRST_NAME, "too long (maximum 40 characters)."),
            FIRST_NAME_CONTAINS_INVALID_CHARACTERS(GROUP.FIRST_NAME, "contains invalid characters."),
            LAST_NAME_NULL_OR_EMPTY(GROUP.LAST_NAME, "empty."),
            LAST_NAME_TOO_SHORT(GROUP.LAST_NAME, "too short (minimum 2 characters)."),
            LAST_NAME_TOO_LONG(GROUP.LAST_NAME, "too long (maximum 40 characters)."),
            LAST_NAME_CONTAINS_INVALID_CHARACTERS(GROUP.LAST_NAME, "contains invalid characters."),
            COUNTRY_CODE_NOT_SET(GROUP.COUNTRY_CODE, "not set."),
            COUNTRY_CODE_NOT_FOUND(GROUP.COUNTRY_CODE, "%s not found."),
            PHONE_NUMBER_NULL_OR_EMPTY(GROUP.PHONE_NUMBER, "empty."),
            PHONE_NUMBER_INVALID(GROUP.PHONE_NUMBER, "invalid."),
            EMAIL_ADDRESS_NULL_OR_EMPTY(GROUP.EMAIL_ADDRESS, "empty."),
            EMAIL_ADDRESS_INVALID(GROUP.EMAIL_ADDRESS, "invalid."),
            BIRTH_DATE_NULL_OR_EMPTY(GROUP.BIRTH_DATE, "empty."),
            STATUS_INVALID(GROUP.STATUS, "invalid."),
            USER_EMPLOYEE_COMMENT_INVALID(GROUP.USER_EMPLOYEE_COMMENT, "invalid.");

            public enum GROUP implements ValidationErrorGroup {
                FIRST_NAME, LAST_NAME, COUNTRY_CODE, PHONE_NUMBER, EMAIL_ADDRESS, BIRTH_DATE, STATUS, USER_EMPLOYEE_COMMENT;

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
                case EMAIL_ADDRESS:
                    groupName = "Email";
                    break;
                case BIRTH_DATE:
                    groupName = "Birthdate";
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
    public static ArrayList<Error> validate(Candidate candidate) {
        return validate(candidate, null);
    }

    /**
     * Validate selected properties.
     */
    public static ArrayList<Error> validate(Candidate candidate, Error.Type.GROUP[] validationGroups) {
        ArrayList<Error> errs = new ArrayList<>(10);

        if (validationGroups == null) {
            errs.addAll(validateFirstName(candidate.getFirstName()));
            errs.addAll(validateLastName(candidate.getLastName()));
            errs.addAll(validateCountryCode(candidate.getCountryCode()));
            errs.addAll(validatePhoneNumber(candidate.getPhoneNumber()));
            errs.addAll(validateEmailAddress(candidate.getEmailAddress()));
            //errs.addAll(validateUserEmployeeComment(candidate.getUserEmployeeComment()));
        } else {
            for (Error.Type.GROUP group : validationGroups) {
                switch (group) {
                    case FIRST_NAME:
                        errs.addAll(validateFirstName(candidate.getFirstName()));
                        break;
                    case LAST_NAME:
                        errs.addAll(validateLastName(candidate.getLastName()));
                        break;
                    case COUNTRY_CODE:
                        errs.addAll(validateCountryCode(candidate.getCountryCode()));
                        break;
                    case PHONE_NUMBER:
                        errs.addAll(validatePhoneNumber(candidate.getPhoneNumber()));
                        break;
                    case EMAIL_ADDRESS:
                        errs.addAll(validateEmailAddress(candidate.getEmailAddress()));
                        break;
                    case BIRTH_DATE:
                        errs.addAll(validateBirthDate(candidate.getBirthDate()));
                        break;
                    case USER_EMPLOYEE_COMMENT:
                        errs.addAll(validateUserEmployeeComment(candidate.getUserEmployeeComment()));
                        break;
                }
            }
        }
        return errs;
    }

    /**
     * Validate the first name.
     */
    public static ArrayList<Error> validateFirstName(String firstName) {
        ArrayList<Error> errs = new ArrayList<>(10);

        if (firstName == null) {
            errs.add(new Error(Error.Type.FIRST_NAME_NULL_OR_EMPTY));
        } else {
            if (firstName.length() < 2) {
                errs.add(new Error(Error.Type.FIRST_NAME_TOO_SHORT));
            } else if (firstName.length() > 40) {
                errs.add(new Error(Error.Type.FIRST_NAME_TOO_LONG));
            }
            if (!firstName.matches("[a-zA-Z ]*")) {
                errs.add(new Error(Error.Type.FIRST_NAME_CONTAINS_INVALID_CHARACTERS));
            }
        }
        return errs;
    }

    /**
     * Validate the last name.
     */
    public static ArrayList<Error> validateLastName(String lastName) {
        ArrayList<Error> errs = new ArrayList<>(10);

        if (lastName == null) {
            errs.add(new Error(Error.Type.LAST_NAME_NULL_OR_EMPTY));
        } else {
            if (lastName.length() < 2) {
                errs.add(new Error(Error.Type.LAST_NAME_TOO_SHORT));
            } else if (lastName.length() > 40) {
                errs.add(new Error(Error.Type.LAST_NAME_TOO_LONG));
            }
            if (!lastName.matches("[a-zA-Z ]*")) {
                errs.add(new Error(Error.Type.LAST_NAME_CONTAINS_INVALID_CHARACTERS));
            }
        }
        return errs;
    }

    /**
     * Validate the country code.
     */
    public static ArrayList<Error> validateCountryCode(int countryCode) {
        ArrayList<Error> errs = new ArrayList<>(4);

        if (countryCode == 0) {
            errs.add(new Error(Error.Type.COUNTRY_CODE_NOT_SET));
        } else if (!Countries.doesCountryCodeExist(countryCode)) {
            errs.add(new Error(Error.Type.COUNTRY_CODE_NOT_FOUND, String.valueOf(countryCode)));
        }
        return errs;
    }

    /**
     * Validate the phone number.
     */
    public static ArrayList<Error> validatePhoneNumber(String phoneNumber) {
        ArrayList<Error> errs = new ArrayList<>(4);

        if (phoneNumber == null || phoneNumber.equals("")) {
            errs.add(new Error(Error.Type.PHONE_NUMBER_NULL_OR_EMPTY));
        } else if (!phoneNumber.matches("\\d{4,11}$")) {
            errs.add(new Error(Error.Type.PHONE_NUMBER_INVALID));
        }
        return errs;
    }

    /**
     * Validate the email address.
     */
    public static ArrayList<Error> validateEmailAddress(String emailAddress) {
        ArrayList<Error> errs = new ArrayList<>(4);

        if (emailAddress == null || emailAddress.equals("")) {
            errs.add(new Error(Error.Type.EMAIL_ADDRESS_NULL_OR_EMPTY));
        } else if (!EmailValidator.getInstance().isValid(emailAddress)) {
            // Note: Apache email address validator uses 72 characters as the maximum valid length
            errs.add(new Error(Error.Type.EMAIL_ADDRESS_INVALID));
        }
        return errs;
    }

    /**
     * Validate the birth date.
     */
    public static ArrayList<Error> validateBirthDate(Date birthDate) {
        ArrayList<Error> errs = new ArrayList<>(2);

        if (birthDate == null) {
            errs.add(new Error(Error.Type.BIRTH_DATE_NULL_OR_EMPTY));
        }
        return errs;
    }

    public static ArrayList<Error> validateUserEmployeeComment(String userEmployeeComment) {
        ArrayList<Error> errs = new ArrayList<>(2);

        if (userEmployeeComment != null) {
            if (userEmployeeComment.isEmpty()) {
                errs.add(new Error(Error.Type.USER_EMPLOYEE_COMMENT_INVALID));
            }
        }
        return errs;
    }

}
