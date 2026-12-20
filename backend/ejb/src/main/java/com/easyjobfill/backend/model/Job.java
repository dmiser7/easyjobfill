package com.easyjobfill.backend.model;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;

import java.util.Date;

/**
 * A job
 */
@JsonAutoDetect
@JsonSerialize(using = JobSerializer.class)
@JsonDeserialize(using = JobDeserializer.class)
public class Job {
    private long id;
    private Type type;
    private String averageHoursPerWeek;
    private boolean overTimePay;
    private int numberOfOpenPositions;
    private boolean benefits;
    private FormType formType;
    private String relocationExpense;
    private boolean sponsorship;
    private boolean travelRequired;
    private String contractDuration;
    private Status status;
    private String title;
    private String clientName;
    private boolean clientNameVisibility;
    private String descriptionHtml;
    private String[] descriptionKeywords;
    private SeniorityLevel seniorityLevel;
    private WorkModel workModel;
    private String experienceRequirements;
    private PayType payType;
    private int exactPay;
    private int minimumPay;
    private int maximumPay;
    private CurrencyType currencyType;
    private PayFrequency payFrequency;
    private String additionalPay;
    private int numMinimumDaysInOffice;
    private String location;
    private RecruitFrom recruitFrom;
    private boolean permissionAllowRecruitersToRepost;
    private FeeType feeType;
    private String feePercentage;
    private int feeFlatRate;
    private String alternateTerms;
    private String clientSpecifiedTerms;
    private long creatorUserEmployeeId;
    private int companyId;
    private Date createdAt;
    private Date deletedAt;

    public enum Type {
        FULL_TIME,
        PART_TIME,
        CONTRACT,
        CONTRACT_TO_HIRE;
    }

    public enum Status {
        OPEN,
        IN_REVIEW,
        CLOSED;
    }

    public enum WorkModel {
        IN_OFFICE,
        REMOTE,
        HYBRID,
        ON_THE_ROAD;
    }

    public enum SeniorityLevel {
        INTERNSHIP,
        ENTRY_LEVEL,
        ASSOCIATE,
        MID_SENIOR_LEVEL,
        DIRECTOR,
        EXECUTIVE,
        NOT_APPLICABLE;
    }

    public enum CurrencyType {
        USD,
        EUR,
        CAD,
        AUD
    }

    public enum PayType {
        PAY_RANGE,
        EXACT_PAY_AMOUNT,
    }

    public enum PayFrequency {
        ANNUALLY,
        MONTHLY,
        WEEKLY,
        DAILY,
        HOURLY,
    }

    public enum FeeType {
        PERCENTAGE_OF_SALARY,
        FLAT_RATE,
    }

    public enum FormType {
        W2,
        TEN99,
        NONE,
    }

    public enum RecruitFrom {
        LOCAL_WITHIN_COMMUTABLE_DISTANCE,
        REGIONAL,
        ANYWHERE_IN_THE_UNITED_STATES,
        WORLDWIDE,
    }

    public Job() {
    }

    public Job(long id, Type type, String averageHoursPerWeek, boolean overTimePay, int numberOfOpenPositions, 
            FormType formType,
            String relocationExpense,
            boolean sponsorship,
            boolean travelRequired,
            String contractDuration,
            boolean benefits, 
            Status status,
            String title, String clientName, boolean clientNameVisibility,
            String descriptionHtml,
            String[] descriptionKeywords,
            WorkModel workModel,
            String experienceRequirements,
            PayType payType,
            int exactPay,
            int minimumPay,
            int maximumPay,
            CurrencyType currencyType,
            PayFrequency payFrequency,
            String additionalPay,
            SeniorityLevel seniorityLevel,
            int numMinimumDaysInOffice,
            String location, RecruitFrom recruitFrom, boolean permissionAllowRecruitersToRepost,
            FeeType feeType, String feePercentage, int feeFlatRate, String alternateTerms, String clientSpecifiedTerms,
            long creatorUserEmployeeId, int companyId,
            Date createdAt, Date deletedAt) {
        this.id = id;
        this.type = type;
        this.averageHoursPerWeek = averageHoursPerWeek;
        this.overTimePay = overTimePay;
        this.numberOfOpenPositions = numberOfOpenPositions;
        this.formType = formType;
        this.relocationExpense = relocationExpense;
        this.sponsorship = sponsorship;
        this.travelRequired = travelRequired;
        this.contractDuration = contractDuration;
        this.benefits = benefits;
        this.status = status;
        this.title = title;
        this.clientName = clientName;
        this.clientNameVisibility = clientNameVisibility;
        this.descriptionHtml = descriptionHtml;
        this.descriptionKeywords = descriptionKeywords;
        this.seniorityLevel = seniorityLevel;
        this.workModel = workModel;
        this.experienceRequirements = experienceRequirements;
        this.payType = payType;
        this.exactPay = exactPay;
        this.minimumPay = minimumPay;
        this.maximumPay = maximumPay;
        this.currencyType = currencyType;
        this.payFrequency = payFrequency;
        this.additionalPay = additionalPay;
        this.numMinimumDaysInOffice = numMinimumDaysInOffice;
        this.location = location;
        this.recruitFrom = recruitFrom;
        this.permissionAllowRecruitersToRepost = permissionAllowRecruitersToRepost;
        this.feeType = feeType;
        this.feeFlatRate = feeFlatRate;
        this.feePercentage = feePercentage;
        this.alternateTerms = alternateTerms;
        this.clientSpecifiedTerms = clientSpecifiedTerms;
        this.creatorUserEmployeeId = creatorUserEmployeeId;
        this.companyId = companyId;
        this.createdAt = createdAt;
        this.deletedAt = deletedAt;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public Type getType() {
        return type;
    }

    public void setType(Type type) {
        this.type = type;
    }

    public String getAverageHoursPerWeek() {
        return averageHoursPerWeek;
    }

    public void setAverageHoursPerWeek(String averageHoursPerWeek) {
        this.averageHoursPerWeek = averageHoursPerWeek;
    }

    public boolean getOverTimePay() {
        return overTimePay;
    }

    public void setOverTimePay(boolean overTimePay) {
        this.overTimePay = overTimePay;
    }

    public int getNumberOfOpenPositions() {
        return numberOfOpenPositions;
    }

    public void setNumberOfOpenPositions(int numberOfOpenPositions) {
        this.numberOfOpenPositions = numberOfOpenPositions;
    }

    public FormType getFormType() {
        return formType;
    }

    public void setFormType(FormType formType) {
        this.formType = formType;
    }

    public String getRelocationExpense() {
        return relocationExpense;
    }

    public void setRelocationExpense(String relocationExpense) {
        this.relocationExpense = relocationExpense;
    }

    public boolean getSponsorship() {
        return sponsorship;
    }

    public void setSponsorship(boolean sponsorship) {
        this.sponsorship = sponsorship;
    }

    public boolean getTravelRequired() {
        return travelRequired;
    }

    public void setTravelRequired(boolean travelRequired) {
        this.travelRequired = travelRequired;
    }

    public String getContractDuration() {
        return contractDuration;
    }

    public void setContractDuration(String contractDuration) {
        this.contractDuration = contractDuration;
    }

    public boolean getBenefits() {
        return benefits;
    }

    public void setBenefits(boolean benefits) {
        this.benefits = benefits;
    }

    public Status getStatus() {
        return status;
    }

    public void setStatus(Status status) {
        this.status = status;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getClientName() {
        return clientName;
    }

    public void setClientName(String clientName) {
        this.clientName = clientName;
    }

    public boolean getClientNameVisibility() {
        return clientNameVisibility;
    }

    public void setClientNameVisibility(boolean clientNameVisibility) {
        this.clientNameVisibility = clientNameVisibility;
    }

    public String getDescriptionHtml() {
        return descriptionHtml;
    }

    public void setDescriptionHtml(String descriptionHtml) {
        this.descriptionHtml = descriptionHtml;
    }

    public String[] getDescriptionKeywords() {
        return descriptionKeywords;
    }

    public void setDescriptionKeywords(String[] descriptionKeywords) {
        this.descriptionKeywords = descriptionKeywords;
    }

    public WorkModel getWorkModel() {
        return workModel;
    }

    public void setWorkModel(WorkModel workModel) {
        this.workModel = workModel;
    }

    public CurrencyType getCurrencyType() {
        return currencyType;
    }

    public void setCurrencyType(CurrencyType currencyType) {
        this.currencyType = currencyType;
    }

    public PayFrequency getPayFrequency() {
        return payFrequency;
    }

    public void setPayFrequency(PayFrequency payFrequency) {
        this.payFrequency = payFrequency;
    }

    public String getAdditionalPay() {
        return additionalPay;
    }

    public void setAdditionalPay(String additionalPay) {
        this.additionalPay = additionalPay;
    }

    public PayType getPayType() {
        return payType;
    }

    public void setPayType(PayType payType) {
        this.payType = payType;
    }

    public String getExperienceRequirements() {
        return experienceRequirements;
    }

    public void setExperienceRequirements(String experienceRequirements) {
        this.experienceRequirements = experienceRequirements;
    }

    public int getExactPay() {
        return exactPay;
    }

    public void setExactPay(int exactPay) {
        this.exactPay = exactPay;
    }

    public int getMinimumPay() {
        return minimumPay;
    }

    public void setMinimumPay(int minimumPay) {
        this.minimumPay = minimumPay;
    }

    public int getMaximumPay() {
        return maximumPay;
    }

    public void setMaximumPay(int maximumPay) {
        this.maximumPay = maximumPay;
    }

    public SeniorityLevel getSeniorityLevel() {
        return seniorityLevel;
    }

    public void setSenioryLevel(SeniorityLevel seniorityLevel) {
        this.seniorityLevel = seniorityLevel;
    }

    public int getNumMinimumDaysInOffice() {
        return numMinimumDaysInOffice;
    }

    public void setNumMinimumDaysInOffice(int numMinimumDaysInOffice) {
        this.numMinimumDaysInOffice = numMinimumDaysInOffice;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public RecruitFrom getRecruitFrom() {
        return recruitFrom;
    }

    public void setRecruitFrom(RecruitFrom recruitFrom) {
        this.recruitFrom = recruitFrom;
    }

    public boolean getPermissionAllowRecruitersToRepost() {
        return permissionAllowRecruitersToRepost;
    }

    public void setPermissionAllowRecruitersToRepost(boolean permissionAllowRecruitersToRepost) {
        this.permissionAllowRecruitersToRepost = permissionAllowRecruitersToRepost;
    }

    public FeeType getFeeType() {
        return feeType;
    }

    public void setFeeType(FeeType feeType) {
        this.feeType = feeType;
    }

    public String getFeePercentage() {
        return feePercentage;
    }

    public void setFeePercentage(String feePercentage) {
        this.feePercentage = feePercentage;
    }

    public int getFeeFlatRate() {
        return feeFlatRate;
    }

    public void setFeeFlatRate(int feeFlatRate) {
        this.feeFlatRate = feeFlatRate;
    }

    public String getAlternateTerms() {
        return alternateTerms;
    }

    public void setAlternateTerms(String alternateTerms) {
        this.alternateTerms = alternateTerms;
    }

    public String getClientSpecifiedTerms() {
        return clientSpecifiedTerms;
    }

    public void setClientSpecifiedTerms(String clientSpecifiedTerms) {
        this.clientSpecifiedTerms = clientSpecifiedTerms;
    }

    public long getCreatorUserEmployeeId() {
        return creatorUserEmployeeId;
    }

    public void setCreatorUserEmployeeId(long creatorUserEmployeeId) {
        this.creatorUserEmployeeId = creatorUserEmployeeId;
    }

    public int getCompanyId() {
        return companyId;
    }

    public void setCompanyId(int companyId) {
        this.companyId = companyId;
    }

    public Date getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Date createdAt) {
        this.createdAt = createdAt;
    }

    public Date getDeletedAt() {
        return deletedAt;
    }

    public void setDeletedAt(Date deletedAt) {
        this.deletedAt = deletedAt;
    }

}
