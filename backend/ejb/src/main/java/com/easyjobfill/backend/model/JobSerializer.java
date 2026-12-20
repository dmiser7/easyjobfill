package com.easyjobfill.backend.model;

import com.easyjobfill.backend.util.DateUtils;
import com.fasterxml.jackson.core.JsonGenerator;
import com.fasterxml.jackson.databind.JsonSerializer;
import com.fasterxml.jackson.databind.SerializerProvider;
import org.json.JSONObject;

import java.io.IOException;

/**
 * The job serializer
 */
public class JobSerializer extends JsonSerializer<Job> {

    @Override
    public void serialize(Job job, JsonGenerator jsonGenerator, SerializerProvider serializerProvider)
            throws IOException {
        JSONObject jobJsonObje = new JSONObject();
        jobJsonObje.put("id", job.getId());
        jobJsonObje.put("type", job.getType());
        jobJsonObje.put("averageHoursPerWeek", job.getAverageHoursPerWeek());
        jobJsonObje.put("overTimePay", job.getOverTimePay());
        jobJsonObje.put("numberOfOpenPositions", job.getNumberOfOpenPositions());
        jobJsonObje.put("benefits", job.getBenefits());
        jobJsonObje.put("formType", job.getFormType());
        jobJsonObje.put("relocationExpense", job.getRelocationExpense());
        jobJsonObje.put("sponsorship", job.getSponsorship());
        jobJsonObje.put("travelRequired", job.getTravelRequired());
        jobJsonObje.put("contractDuration", job.getContractDuration());
        jobJsonObje.put("status", job.getStatus());
        jobJsonObje.put("title", job.getTitle());
        jobJsonObje.put("descriptionHtml", job.getDescriptionHtml());
        jobJsonObje.put("descriptionKeywords", job.getDescriptionKeywords());
        jobJsonObje.put("workModel", job.getWorkModel());
        jobJsonObje.put("experienceRequirements", job.getExperienceRequirements());
        jobJsonObje.put("payType", job.getPayType());
        jobJsonObje.put("exactPay", job.getExactPay());
        jobJsonObje.put("minimumPay", job.getMinimumPay());
        jobJsonObje.put("maximumPay", job.getMaximumPay());
        jobJsonObje.put("currencyType", job.getCurrencyType());
        jobJsonObje.put("payFrequency", job.getPayFrequency());
        if (job.getAdditionalPay() == null) {
            jobJsonObje.put("additionalPay", JSONObject.NULL);
        } else {
            jobJsonObje.put("additionalPay", job.getAdditionalPay());
        }
        jobJsonObje.put("numMinimumDaysInOffice", job.getNumMinimumDaysInOffice());
        if (job.getLocation() == null) {
            jobJsonObje.put("location", JSONObject.NULL);
        } else {
            jobJsonObje.put("location", job.getLocation());
        }
        jobJsonObje.put("recruitFrom", job.getRecruitFrom());
        jobJsonObje.put("permissionAllowRecruitersToRepost", job.getPermissionAllowRecruitersToRepost());
        jobJsonObje.put("feeType", job.getFeeType());
        jobJsonObje.put("feePercentage", job.getFeePercentage());
        jobJsonObje.put("feeFlatRate", job.getFeeFlatRate());
        jobJsonObje.put("alternateTerms", job.getAlternateTerms());
        jobJsonObje.put("clientSpecifiedTerms", job.getClientSpecifiedTerms());
        jobJsonObje.put("creatorUserEmployeeId", job.getCreatorUserEmployeeId());
        jobJsonObje.put("companyId", job.getCompanyId());
        if (job.getCreatedAt() != null) {
            jobJsonObje.put("created_at", DateUtils.toIso8601NoMillis(job.getCreatedAt()) + "Z");
        }
        if (job.getCreatedAt() != null) {
            jobJsonObje.put("deleted_at", DateUtils.toIso8601NoMillis(job.getDeletedAt()) + "Z");
        }

        jsonGenerator.writeRawValue(jobJsonObje.toString());
    }

}
