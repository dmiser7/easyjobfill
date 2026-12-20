package com.easyjobfill.backend.validation;

import com.easyjobfill.backend.configuration.ResourceValidationConfigurations;
import com.easyjobfill.backend.model.User;
import com.easyjobfill.backend.util.Countries;
import org.apache.commons.validator.routines.EmailValidator;

import java.util.ArrayList;
import java.util.Date;
import java.util.regex.Pattern;

/**
 * User properties validator
 */
public class UserValidator {
    private static Pattern PASSWORD_CAPITAL_LETTER_PATTERN = Pattern.compile("[A-Z]");
    private static Pattern PASSWORD_SPECIAL_CHARACTERS_PATTERN = Pattern.compile(
            ResourceValidationConfigurations.User.passwordSpecialCharactersRegex());

    public static class Error implements ValidationError {
        
        public enum TYPE implements ValidationErrorType {
            NAME_NULL_OR_EMPTY(GROUP.NAME, "empty."),
            NAME_TOO_SHORT(GROUP.NAME, "too short (minimum %s characters)."),
            NAME_TOO_LONG(GROUP.NAME, "too long (maximum %s characters)."),
            NAME_CONTAINS_UPPERCASE_CHARACTERS(GROUP.NAME, "contains uppercase characters."),
            NAME_CONTAINS_INVALID_CHARACTERS(GROUP.NAME, "contains invalid characters."),
            NAME_DOES_NOT_BEGIN_WITH_AN_ALPHA_CHARACTER(GROUP.NAME, "does not begin with an alpha character."),
            NAME_CONTAINS_UNALLOWED_WORDS(GROUP.NAME, "contains unallowed words."),
            PASSWORD_NULL_OR_EMPTY(GROUP.PASSWORD, "empty."),
            PASSWORD_TOO_SHORT(GROUP.PASSWORD, "too short (minimum %s characters)."),
            PASSWORD_TOO_LONG(GROUP.PASSWORD, "too long (maximum %s characters)."),
            PASSWORD_CONTAINS_INVALID_CHARACTERS(GROUP.PASSWORD, "contains invalid characters."),
            PASSWORD_DOES_NOT_CONTAIN_CAPITAL_LETTER(GROUP.PASSWORD, "does not contain a capital letter."),
            PASSWORD_DOES_NOT_CONTAIN_SPECIAL_CHARACTER(GROUP.PASSWORD, "does not contain a special character."),
            COUNTRY_CODE_NOT_SET(GROUP.COUNTRY_CODE, "not set."),
            COUNTRY_CODE_NOT_FOUND(GROUP.COUNTRY_CODE, "%s not found."),
            PHONE_NUMBER_NULL_OR_EMPTY(GROUP.PHONE_NUMBER, "empty."),
            PHONE_NUMBER_INVALID(GROUP.PHONE_NUMBER, "invalid."),
            EMAIL_ADDRESS_NULL_OR_EMPTY(GROUP.EMAIL_ADDRESS, "empty."),
            EMAIL_ADDRESS_INVALID(GROUP.EMAIL_ADDRESS, "invalid."),
            FIRST_NAME_NULL_OR_EMPTY(GROUP.FIRST_NAME, "empty."),
            FIRST_NAME_TOO_SHORT(GROUP.FIRST_NAME, "too short (minimum 2 characters)."),
            FIRST_NAME_TOO_LONG(GROUP.FIRST_NAME, "too long (maximum 40 characters)."),
            FIRST_NAME_CONTAINS_INVALID_CHARACTERS(GROUP.FIRST_NAME, "contains invalid characters."),
            LAST_NAME_NULL_OR_EMPTY(GROUP.LAST_NAME, "empty."),
            LAST_NAME_TOO_SHORT(GROUP.LAST_NAME, "too short (minimum 2 characters)."),
            LAST_NAME_TOO_LONG(GROUP.LAST_NAME, "too long (maximum 40 characters)."),
            LAST_NAME_CONTAINS_INVALID_CHARACTERS(GROUP.LAST_NAME, "contains invalid characters."),
            BIRTH_DATE_NULL_OR_EMPTY(GROUP.BIRTH_DATE, "empty.");

            public enum GROUP implements ValidationErrorGroup {
                NAME, PASSWORD, BIRTH_DATE, COUNTRY_CODE, PHONE_NUMBER, EMAIL_ADDRESS, FIRST_NAME, LAST_NAME;

                @Override
                public String toString() {
                    String str = super.toString().toLowerCase().replaceAll("_", " ");
                    return str.substring(0, 1).toUpperCase() + str.substring(1);
                }
            }

            private GROUP mGroup;
            private String mBaseDescription;

            TYPE(GROUP group, String baseDescription) {
                mGroup = group;
                mBaseDescription = baseDescription;
            }

            public GROUP getGroup() { return mGroup; }
            public String getBaseDescription() { return mBaseDescription; }
            public void setDescription(String description) { mBaseDescription = description; }
        }

        private TYPE mType;
        private String mDescription;

        public Error(TYPE type, Object... descriptionArgs) {
            mType = type;
            if (descriptionArgs.length == 0) {
                mDescription = mType.getBaseDescription();
            } else {
                mDescription = String.format(mType.getBaseDescription(), descriptionArgs);
            }
        }

        @Override
        public TYPE getType() {
            return mType;
        }

        @Override
        public String toString() {
            // Alter some group names to be more user-friendly as this string is used in application messages.
            String groupName;

            switch (mType.getGroup()) {
                case NAME:
                    groupName = "Username";
                    break;
                case BIRTH_DATE:
                    groupName = "Birthdate";
                    break;
                case EMAIL_ADDRESS:
                    groupName = "Email";
                    break;
                default:
                    groupName = mType.getGroup().toString();
                    break;
            }
            return groupName + " " + mDescription;
        }
    }

    /**
     * Validate all user properties.
     */
    public static ArrayList<Error> validate(User user, Error.TYPE.GROUP[] validationGroups) {
        ArrayList<Error> errs = new ArrayList<>(10);

        for (Error.TYPE.GROUP group : validationGroups) {
            switch (group) {
                case NAME:
                    errs.addAll(validateName(user.getName()));
                    break;
                case PASSWORD:
                    errs.addAll(validatePassword(user.getPassword()));
                    break;
                case BIRTH_DATE:
                    errs.addAll(validateBirthDate(user.getBirthDate()));
                    break;
                case COUNTRY_CODE:
                    errs.addAll(validateCountryCode(user.getCountryCode()));
                    break;
                case PHONE_NUMBER:
                    errs.addAll(validatePhoneNumber(user.getPhoneNumber()));
                    break;
                case EMAIL_ADDRESS:
                    errs.addAll(validateEmailAddress(user.getEmailAddress()));
                    break;
                case FIRST_NAME:
                    errs.addAll(validateFirstName(user.getFirstName()));
                    break;
                case LAST_NAME:
                    errs.addAll(validateLastName(user.getLastName()));
                    break;
            }
        }
        return errs;
    }

    /**
     * Validate a user name.
     */
    public static ArrayList<Error> validateName(String name) {
        ArrayList<Error> errs = new ArrayList<>(10);

        if (name == null || name.equals("")) {
            errs.add(new Error(Error.TYPE.NAME_NULL_OR_EMPTY));
        } else {
            if (name.length() < ResourceValidationConfigurations.User.nameMinimumLength()) {
                errs.add(new Error(Error.TYPE.NAME_TOO_SHORT, String.valueOf(ResourceValidationConfigurations.User
                        .nameMinimumLength())));
            } else if (name.length() > ResourceValidationConfigurations.User.nameMaximumLength()) {
                errs.add(new Error(Error.TYPE.NAME_TOO_LONG, String.valueOf(ResourceValidationConfigurations.User
                        .nameMaximumLength())));
            }

            if (name.matches(".*[A-Z].*")) {
                errs.add(new Error(Error.TYPE.NAME_CONTAINS_UPPERCASE_CHARACTERS));
            } else if (!name.matches(ResourceValidationConfigurations.User.nameValidCharactersRegex())) {
                errs.add(new Error(Error.TYPE.NAME_CONTAINS_INVALID_CHARACTERS));
            }

            if (!name.matches("[a-zA-Z]+.*")) {
                errs.add(new Error(Error.TYPE.NAME_DOES_NOT_BEGIN_WITH_AN_ALPHA_CHARACTER));
            }

            if (org.apache.commons.lang3.StringUtils.indexOfAny(name.toLowerCase(),
                    ResourceValidationConfigurations.TextEntities.primaryUnallowedWords().split(",")) > 0) {
                errs.add(new Error(Error.TYPE.NAME_CONTAINS_UNALLOWED_WORDS));
            } else if (org.apache.commons.lang3.StringUtils.indexOfAny(name.toLowerCase(),
                    ResourceValidationConfigurations.TextEntities.secondaryUnallowedWords().split(",")) > 0) {
                errs.add(new Error(Error.TYPE.NAME_CONTAINS_UNALLOWED_WORDS));
            }
        }
        return errs;
    }

    /**
     * Validate a user password.
     */
    public static ArrayList<Error> validatePassword(String password) {
        ArrayList<Error> errs = new ArrayList<>(10);

        if (password == null || password.equals("")) {
            errs.add(new Error(Error.TYPE.PASSWORD_NULL_OR_EMPTY));
        } else {
            if (password.length() < ResourceValidationConfigurations.User.passwordMinimumLength()) {
                errs.add(new Error(Error.TYPE.PASSWORD_TOO_SHORT, String.valueOf(
                        ResourceValidationConfigurations.User.passwordMinimumLength())));
            } else if (password.length() > ResourceValidationConfigurations.User.passwordMaximumLength()) {
                errs.add(new Error(Error.TYPE.PASSWORD_TOO_LONG, String.valueOf(ResourceValidationConfigurations.User
                        .passwordMaximumLength())));
            }

            if (!password.matches(ResourceValidationConfigurations.User.passwordValidCharactersRegex())) {
                errs.add(new Error(Error.TYPE.PASSWORD_CONTAINS_INVALID_CHARACTERS));
            }// else if (!PASSWORD_CAPITAL_LETTER_PATTERN.matcher(password).find()) {
            //    errs.add(new Error(Error.TYPE.PASSWORD_DOES_NOT_CONTAIN_CAPITAL_LETTER));
            //}
        }
        return errs;
    }

    /**
     * Validate a user birth date.
     */
    public static ArrayList<Error> validateBirthDate(Date birthDate) {
        ArrayList<Error> errs = new ArrayList<>(10);

        if (birthDate == null) {
            errs.add(new Error(Error.TYPE.BIRTH_DATE_NULL_OR_EMPTY));
        }
        return errs;
    }

    /**
     * Validate a user country code.
     */
    public static ArrayList<Error> validateCountryCode(int countryCode) {
        ArrayList<Error> errs = new ArrayList<>(4);

        if (countryCode == 0) {
            errs.add(new Error(Error.TYPE.COUNTRY_CODE_NOT_SET));
        } else if (!Countries.doesCountryCodeExist(countryCode)) {
            errs.add(new Error(Error.TYPE.COUNTRY_CODE_NOT_FOUND, String.valueOf(countryCode)));
        }
        return errs;
    }

    /**
     * Validate a user phone number.
     */
    public static ArrayList<Error> validatePhoneNumber(String phoneNumber) {
        ArrayList<Error> errs = new ArrayList<>(4);

        if (phoneNumber == null || phoneNumber.equals("")) {
            errs.add(new Error(Error.TYPE.PHONE_NUMBER_NULL_OR_EMPTY));
        } else if (!phoneNumber.matches("\\d{4,11}$")) {
            errs.add(new Error(Error.TYPE.PHONE_NUMBER_INVALID));
        }
        return errs;
    }

    /**
     * Validate a user email address.
     */
    public static ArrayList<Error> validateEmailAddress(String emailAddress) {
        ArrayList<Error> errs = new ArrayList<>(4);

        if (emailAddress == null || emailAddress.equals("")) {
            errs.add(new Error(Error.TYPE.EMAIL_ADDRESS_NULL_OR_EMPTY));
        } else if (!EmailValidator.getInstance().isValid(emailAddress)) {
            // Note: Apache email address validator uses 72 characters as the maximum valid length
            errs.add(new Error(Error.TYPE.EMAIL_ADDRESS_INVALID));
        }
        return errs;
    }

    /**
     * Validate a user first name.
     */
    public static ArrayList<Error> validateFirstName(String firstName) {
        ArrayList<Error> errs = new ArrayList<>(10);

        if (firstName == null) {
            errs.add(new Error(Error.TYPE.FIRST_NAME_NULL_OR_EMPTY));
        } else {
            if (firstName.length() < 2) {
                errs.add(new Error(Error.TYPE.FIRST_NAME_TOO_SHORT));
            } else if (firstName.length() > 40) {
                errs.add(new Error(Error.TYPE.FIRST_NAME_TOO_LONG));
            }
            if (!firstName.matches("[a-zA-Z ]*")) {
                errs.add(new Error(Error.TYPE.FIRST_NAME_CONTAINS_INVALID_CHARACTERS));
            }
        }
        return errs;
    }

    /**
     * Validate a user last name.
     */
    public static ArrayList<Error> validateLastName(String lastName) {
        ArrayList<Error> errs = new ArrayList<>(10);

        if (lastName == null) {
            errs.add(new Error(Error.TYPE.LAST_NAME_NULL_OR_EMPTY));
        } else {
            if (lastName.length() < 2) {
                errs.add(new Error(Error.TYPE.LAST_NAME_TOO_SHORT));
            } else if (lastName.length() > 40) {
                errs.add(new Error(Error.TYPE.LAST_NAME_TOO_LONG));
            }
            if (!lastName.matches("[a-zA-Z ]*")) {
                errs.add(new Error(Error.TYPE.LAST_NAME_CONTAINS_INVALID_CHARACTERS));
            }
        }
        return errs;
    }

}
