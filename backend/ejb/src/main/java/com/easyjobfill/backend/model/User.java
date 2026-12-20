package com.easyjobfill.backend.model;

import com.easyjobfill.backend.database.DbConstants;
import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;

import java.util.Date;

/**
 * A user
 */
@JsonAutoDetect
@JsonSerialize(using = UserSerializer.class)
@JsonDeserialize(using = UserDeserializer.class)
public class User {
    public enum AccountType {
        ADMIN("admin", "Admin"),
        RECRUITER("recruiter", "Recruiter"),
        EMPLOYEE("employee", "Employer"),
        SEARCH_FIRM("searchFirm", "Search Firm");

        private String jsonKeyName;
        private String displayName;

        AccountType(String jsonKeyName, String displayName) {
            this.jsonKeyName = jsonKeyName;
            this.displayName = displayName;
        }

        public String getJsonKeyName() { return jsonKeyName; }
        public String getDisplayName() { return displayName; }

        public static AccountType getFromDatabaseTableName(String databaseTableName) {
            switch (databaseTableName) {
                case DbConstants.SQL.Users.TBL_USER_RECRUITER:
                    return RECRUITER;
                case DbConstants.SQL.Users.TBL_USER_EMPLOYEE:
                    return EMPLOYEE;
                case DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM:
                    return SEARCH_FIRM;
            }
            return null;
        }
    }

    private long id;
    private AccountType accountType;
    private String name;
    private String password;
    private int countryCode;
    private String phoneNumber;
    private String emailAddress;
    private String firstName;
    private String lastName;
    private Date birthDate;
    private boolean isVerified;

    public User() { }

    public User(AccountType accountType, String name, String password, int countryCode, String phoneNumber, String emailAddress,
                Date birthDate, boolean isVerified) {
        this.accountType = accountType;
        this.name = name;
        this.password = password;
        this.countryCode = countryCode;
        this.phoneNumber = phoneNumber;
        this.emailAddress = emailAddress;
        this.birthDate = birthDate;
        this.isVerified = isVerified;
    }

    public User(long id, AccountType accountType, String name, String password, int countryCode, String phoneNumber, String emailAddress,
                String firstName, String lastName, Date birthDate, boolean isVerified) {
        this(accountType, name, password, countryCode, phoneNumber, emailAddress, birthDate, isVerified);
        this.id = id;
        this.accountType = accountType;
        this.firstName = firstName;
        this.lastName = lastName;
        this.birthDate = birthDate;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public AccountType getAccountType() {
        return accountType;
    }

    public void setAccountType(AccountType accountType) {
        this.accountType = accountType;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public int getCountryCode() {
        return countryCode;
    }

    public void setCountryCode(int countryCode) {
        this.countryCode = countryCode;
    }

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    public String getEmailAddress() {
        return emailAddress;
    }

    public void setEmailAddress(String emailAddress) {
        this.emailAddress = emailAddress;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public Date getBirthDate() {
        return birthDate;
    }

    public void setBirthDate(Date birthDate) {
        this.birthDate = birthDate;
    }

    public boolean isVerified() {
        return isVerified;
    }

    public void setIsVerified(boolean isVerified) {
        this.isVerified = isVerified;
    }

}
