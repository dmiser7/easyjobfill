package com.easyjobfill.backend.validation;

import com.easyjobfill.backend.configuration.ResourceValidationConfigurations;
import com.easyjobfill.backend.model.Job;

import java.util.ArrayList;
import java.util.Date;

/**
 * Job validator
 */
public class JobValidator {

    public static class Error implements ValidationError {

        public enum Type implements ValidationErrorType {
            TYPE_NULL(GROUP.TYPE, "null."),
            TITLE_NULL_OR_EMPTY(GROUP.TITLE, "empty."),
            TITLE_TOO_SHORT(GROUP.TITLE, "too short (minimum %s characters)."),
            TITLE_TOO_LONG(GROUP.TITLE, "too long (maximum %s characters)."),
            TITLE_DOES_NOT_BEGIN_WITH_AN_ALPHA_CHARACTER(GROUP.TITLE, "does not begin with an alpha character."),
            DESCRIPTION_NULL_OR_EMPTY(GROUP.DESCRIPTION, "empty."),
            DESCRIPTION_TOO_SHORT(GROUP.DESCRIPTION, "too short (minimum %s characters)."),
            DESCRIPTION_TOO_LONG(GROUP.DESCRIPTION, "too long (maximum %s characters)."),
            WORK_MODEL_NULL(GROUP.WORK_MODEL, "null."),
            SENIORITY_LEVEL_NULL(GROUP.SENIORITY_LEVEL, "null."),
            OWNER_USER_ID_NOT_SET(GROUP.OWNER_USER_ID, "not set."),
            CREATED_AT_NULL(GROUP.CREATED_AT, "null."),
            DELETED_AT_NULL(GROUP.DELETED_AT, "null.");

            public enum GROUP implements ValidationErrorGroup {
                TYPE, TITLE, DESCRIPTION, WORK_MODEL, OWNER_USER_ID, CREATED_AT, DELETED_AT, SENIORITY_LEVEL;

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

            public GROUP getGroup() {
                return group;
            }

            public String getBaseDescription() {
                return baseDescription;
            }

            public void setDescription(String description) {
                baseDescription = description;
            }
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
            // Alter some group names to be more user-friendly as this string is used in
            // application messages.
            String groupName;

            switch (type.getGroup()) {
                case TYPE:
                    groupName = "Type";
                    break;
                case TITLE:
                    groupName = "Title";
                    break;
                case DESCRIPTION:
                    groupName = "Description";
                    break;
                case SENIORITY_LEVEL:
                    groupName = "Seniority Level";
                    break;
                case WORK_MODEL:
                    groupName = "Work Model";
                    break;
                case OWNER_USER_ID:
                    groupName = "Owner user ID";
                    break;
                case CREATED_AT:
                    groupName = "Created at";
                    break;
                case DELETED_AT:
                    groupName = "Deleted at";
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
    public static ArrayList<Error> validate(Job job) {
        return validate(job, null);
    }

    /**
     * Validate selected properties.
     */
    public static ArrayList<Error> validate(Job job, Error.Type.GROUP[] validationGroups) {
        ArrayList<Error> errs = new ArrayList<>(10);

        if (validationGroups == null) {
            errs.addAll(validateType(job.getType()));
            errs.addAll(validateTitle(job.getTitle()));
            errs.addAll(validateDescription(job.getDescriptionHtml()));
            // errs.addAll(validateExperienceRequirements(job.getExperienceRequirements()));
            errs.addAll(validateWorkModel(job.getWorkModel()));
            // No need to validate this as the userId is provided in the request parameters.
            // errs.addAll(validateCreatorUserEmployeeId(job.getCreatorUserEmployeeId()));
        } else {
            for (Error.Type.GROUP group : validationGroups) {
                switch (group) {
                    case TYPE:
                        errs.addAll(validateType(job.getType()));
                        break;
                    case TITLE:
                        errs.addAll(validateTitle(job.getTitle()));
                        break;
                    case DESCRIPTION:
                        errs.addAll(validateDescription(job.getDescriptionHtml()));
                        break;
                    // case EXPERIENCE_REQUIREMENTS:
                    // errs.addAll(validateExperienceRequirements(job.getExperienceRequirements()));
                    // break;
                    case SENIORITY_LEVEL:
                        errs.addAll(validateSeniorityLevel(job.getSeniorityLevel()));
                        break;
                    case WORK_MODEL:
                        errs.addAll(validateWorkModel(job.getWorkModel()));
                        break;
                    case OWNER_USER_ID:
                        errs.addAll(validateCreatorUserEmployeeId(job.getCreatorUserEmployeeId()));
                        break;
                    case CREATED_AT:
                        errs.addAll(validateCreatedAt(job.getCreatedAt()));
                        break;
                    case DELETED_AT:
                        errs.addAll(validateCreatedAt(job.getDeletedAt()));
                        break;
                }
            }
        }
        return errs;
    }

    public static ArrayList<Error> validateType(Job.Type type) {
        ArrayList<Error> errs = new ArrayList<>(2);

        if (type == null || type.equals("")) {
            errs.add(new Error(Error.Type.TYPE_NULL));
        }
        return errs;
    }

    public static ArrayList<Error> validateTitle(String title) {
        ArrayList<Error> errs = new ArrayList<>(10);

        if (title == null || title.equals("")) {
            errs.add(new Error(Error.Type.TITLE_NULL_OR_EMPTY));
        } else {
            if (title.length() < ResourceValidationConfigurations.User.nameMinimumLength()) {
                errs.add(new Error(Error.Type.TITLE_TOO_SHORT,
                        String.valueOf(ResourceValidationConfigurations.User.nameMinimumLength())));
            } else if (title.length() > ResourceValidationConfigurations.User.nameMaximumLength()) {
                errs.add(new Error(Error.Type.TITLE_TOO_LONG,
                        String.valueOf(ResourceValidationConfigurations.User.nameMaximumLength())));
            }

            if (!title.matches("[a-zA-Z]+.*")) {
                errs.add(new Error(Error.Type.TITLE_DOES_NOT_BEGIN_WITH_AN_ALPHA_CHARACTER));
            }
        }
        return errs;
    }

    public static ArrayList<Error> validateDescription(String description) {
        ArrayList<Error> errs = new ArrayList<>(5);

        if (description == null || description.equals("")) {
            errs.add(new Error(Error.Type.DESCRIPTION_NULL_OR_EMPTY));
        } else {
            if (description.length() < 4) {
                errs.add(new Error(Error.Type.DESCRIPTION_TOO_SHORT, 4));
            } else if (description.length() > 30000) {
                errs.add(new Error(Error.Type.DESCRIPTION_TOO_LONG, 30000));
            }
        }
        return errs;
    }

    public static ArrayList<Error> validateSeniorityLevel(Job.SeniorityLevel seniorityLevel) {
        ArrayList<Error> errs = new ArrayList<>(2);

        if (seniorityLevel == null || seniorityLevel.equals("")) {
            errs.add(new Error(Error.Type.SENIORITY_LEVEL_NULL));
        }
        return errs;
    }

    public static ArrayList<Error> validateWorkModel(Job.WorkModel workModel) {
        ArrayList<Error> errs = new ArrayList<>(2);

        if (workModel == null || workModel.equals("")) {
            errs.add(new Error(Error.Type.WORK_MODEL_NULL));
        }
        return errs;
    }

    public static ArrayList<Error> validateCreatorUserEmployeeId(long ownerUserId) {
        ArrayList<Error> errs = new ArrayList<>(2);

        if (ownerUserId == 0) {
            errs.add(new Error(Error.Type.OWNER_USER_ID_NOT_SET));
        }
        return errs;
    }

    public static ArrayList<Error> validateCreatedAt(Date createdAt) {
        ArrayList<Error> errs = new ArrayList<>(2);

        if (createdAt == null) {
            errs.add(new Error(Error.Type.CREATED_AT_NULL));
        }
        return errs;
    }

    public static ArrayList<Error> validateDeletedAt(Date createdAt) {
        ArrayList<Error> errs = new ArrayList<>(2);

        if (createdAt == null) {
            errs.add(new Error(Error.Type.DELETED_AT_NULL));
        }
        return errs;
    }

}
