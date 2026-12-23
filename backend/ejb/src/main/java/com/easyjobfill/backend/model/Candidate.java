package com.easyjobfill.backend.model;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;

import java.util.Date;

/**
 * A candidate
 */
@JsonAutoDetect
@JsonSerialize(using = CandidateSerializer.class)
@JsonDeserialize(using = CandidateDeserializer.class)
public class Candidate {
    /**
     * The original built-in statuses. Statuses are now stored as text (for example "IN_REVIEW")
     * so admins can add their own from the website; this list is kept for reference.
     */
    public enum Status {
        IN_REVIEW,
        ATTEMPTED_CONTACT,
        INTERVIEW_SCHEDULED,
        NO_RESPONSE_FROM_CANDIDATE,
        DECLINED_OFFER,
        ACCEPTED_OFFER,
        HIRED,
        JOB_FILLED,
        ANOTHER_CANDIDATE_HIRED,
        REJECTED_DOES_NOT_MEET_REQUIREMENTS,
        REJECTED_MORE_QUALIFIED_CANDIDATES_IN_PIPELINE,
        IN_RETENTION,
        ALREADY_APPLIED_THROUGH_ANOTHER_SOURCE,
        FOLLOW_UP_REQUEST,
        COMMENT_ADDED,
        JOB_ON_HOLD,
    }

    private long id;
    private String firstName;
    private String lastName;
    private int countryCode;
    private String phoneNumber;
    private String emailAddress;
    private Date birthDate;
    private long resumeFilePdfId;
    private String status;
    private String userEmployeeComment;
    private int[] submittedToJobCompanyIds;
    private long[] submittedToJobIds;
    private long submittedByUserRecruiterId;

    public Candidate() { }

    public Candidate(long id, String firstName, String lastName, int countryCode, String phoneNumber,
                     String emailAddress, Date birthDate, long resumeFilePdfId, String status,
                     String userEmployeeComment, int[] submittedToJobCompanyIds,
                     long[] submittedToJobIds, long submittedByUserRecruiterId) {
        this.id = id;
        this.firstName = firstName;
        this.lastName = lastName;
        this.countryCode = countryCode;
        this.phoneNumber = phoneNumber;
        this.emailAddress = emailAddress;
        this.birthDate = birthDate;
        this.resumeFilePdfId = resumeFilePdfId;
        this.status = status;
        this.userEmployeeComment = userEmployeeComment;
        this.submittedToJobCompanyIds = submittedToJobCompanyIds;
        this.submittedToJobIds = submittedToJobIds;
        this.submittedByUserRecruiterId = submittedByUserRecruiterId;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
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

    public Date getBirthDate() {
        return birthDate;
    }

    public void setBirthDate(Date birthDate) {
        this.birthDate = birthDate;
    }

    public long getResumeFilePdfId() {
        return resumeFilePdfId;
    }

    public void setResumeFilePdfId(long resumeFilePdfId) {
        this.resumeFilePdfId = resumeFilePdfId;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getUserEmployeeComment() {
        return userEmployeeComment;
    }

    public void setUserEmployeeComment(String userEmployeeComment) {
        this.userEmployeeComment = userEmployeeComment;
    }

    public int[] getSubmittedToJobCompanyIds() {
        return submittedToJobCompanyIds;
    }

    public void setSubmittedToJobCompanyIds(int[] submittedToJobCompanyIds) {
        this.submittedToJobCompanyIds = submittedToJobCompanyIds;
    }

    public long[] getSubmittedToJobIds() {
        return submittedToJobIds;
    }

    public void setSubmittedToJobIds(long[] submittedToJobIds) {
        this.submittedToJobIds = submittedToJobIds;
    }

    public long getSubmittedByUserRecruiterId() {
        return submittedByUserRecruiterId;
    }

    public void setSubmittedByUserRecruiterId(long submittedByUserRecruiterId) {
        this.submittedByUserRecruiterId = submittedByUserRecruiterId;
    }

}
