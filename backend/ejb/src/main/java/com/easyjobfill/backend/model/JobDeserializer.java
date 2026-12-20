package com.easyjobfill.backend.model;

import com.easyjobfill.backend.model.Job.RecruitFrom;
import com.easyjobfill.backend.util.DateUtils;
import com.easyjobfill.backend.util.DevLogger;
import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.deser.std.StdDeserializer;
import com.fasterxml.jackson.databind.node.ArrayNode;

import java.io.IOException;
import java.util.Date;

/**
 * The job deserializer
 */
public class JobDeserializer extends StdDeserializer<Job> {

    public JobDeserializer() {
        this(null);
    }

    public JobDeserializer(Class<?> vc) {
        super(vc);
    }

    @Override
    public Job deserialize(JsonParser jp, DeserializationContext ctxt) throws IOException {
        JsonNode rootJsonNode = jp.getCodec().readTree(jp);
        long id = 0;
        Job.Type type = null;
        String averageHoursPerWeek = "40";
        boolean overTimePay = false;
        int numberOfOpenPositions = 1;
        Job.FormType formType = null;
        String relocationExpense = null;
        boolean sponsorship = false;
        boolean travelRequired = false;
        String contractDuration = null;
        boolean benefits = false;
        Job.Status status = null;
        String title = null;
        String clientName = null;
        boolean clientNameVisibility = true;
        String descriptionHtml = null;
        String[] descriptionKeywords = null;
        String experienceRequirements = null;
        // String[] preferredQualifications = null;
        Job.WorkModel workModel = null;
        Job.PayType payType = null;
        Job.CurrencyType currencyType = null;
        Job.PayFrequency payFrequency = null;
        String additionalPay = null;
        int exactPay = 0;
        int maximumPay = 0;
        int minimumPay = 0;
        Job.SeniorityLevel seniorityLevel = null;
        int numMinimumDaysInOffice = 0;
        String location = null;
        RecruitFrom recruitFrom = null;
        // String scheduleDescription = null;
        boolean permissionAllowRecruitersToRepost = false;
        Job.FeeType feeType = null;
        String feePercentage = null;
        int feeFlatRate = 0;
        String alternateTerms = null;
        String clientSpecifiedTerms = null;
        long creatorUserEmployeeId = 0;
        int companyId = 0;
        Date createdAt = null;
        Date deletedAt = null;
        if (rootJsonNode.has("id")) {
            id = rootJsonNode.get("id").longValue();
        }
        if (rootJsonNode.has("type")) {
            type = Job.Type.valueOf(rootJsonNode.get("type").asText());
        }
        if (rootJsonNode.has("averageHoursPerWeek")) {
            averageHoursPerWeek = rootJsonNode.get("averageHoursPerWeek").asText();
        }
        if (rootJsonNode.has("numberOfOpenPositions")) {
            numberOfOpenPositions = rootJsonNode.get("numberOfOpenPositions").intValue();
        }
        if (rootJsonNode.has("formType")) {
            formType = Job.FormType.valueOf(rootJsonNode.get("formType").asText());
        }
        if (rootJsonNode.has("overTimePay")) {
            overTimePay = rootJsonNode.get("overTimePay").asBoolean();
        }
        if (rootJsonNode.has("sponsorship")) {
            sponsorship = rootJsonNode.get("sponsorship").asBoolean();
        }
        if (rootJsonNode.has("travelRequired")) {
            travelRequired = rootJsonNode.get("travelRequired").asBoolean();
        }
        if (rootJsonNode.has("benefits")) {
            benefits = rootJsonNode.get("benefits").asBoolean();
        }
        if (rootJsonNode.has("relocationExpense")) {
            relocationExpense = rootJsonNode.get("relocationExpense").asText();
        }
        if (rootJsonNode.has("contractDuration")) {
            contractDuration = rootJsonNode.get("contractDuration").asText();
        }
        if (rootJsonNode.has("status")) {
            status = Job.Status.valueOf(rootJsonNode.get("status").asText());
        }
        if (rootJsonNode.has("title")) {
            title = rootJsonNode.get("title").asText();
        }
        if (rootJsonNode.has("clientName")) {
            clientName = rootJsonNode.get("clientName").asText();
        }
        if (rootJsonNode.has("clientNameVisibility")) {
            clientNameVisibility = rootJsonNode.get("clientNameVisibility").asBoolean();
        }
        if (rootJsonNode.has("descriptionHtml")) {
            descriptionHtml = rootJsonNode.get("descriptionHtml").asText();
        }
        if (rootJsonNode.has("descriptionKeywords")) {
            if (!rootJsonNode.get("descriptionKeywords").asText().equals("null")) {
                ArrayNode descriptionKeywordsJsonArray = (ArrayNode) rootJsonNode.get("descriptionKeywords");
                descriptionKeywords = new String[descriptionKeywordsJsonArray.size()];
                for (int i = 0; i < descriptionKeywordsJsonArray.size(); i++) {
                    descriptionKeywords[i] = descriptionKeywordsJsonArray.get(i).textValue();
                }
            }
        }
        // if (rootJsonNode.has("experienceRequirements")) {
        // if (!rootJsonNode.get("experienceRequirements").asText().equals("null")) {
        // ArrayNode experienceRequirementsJsonArray = (ArrayNode)
        // rootJsonNode.get("experienceRequirements");
        // experienceRequirements = new String[experienceRequirementsJsonArray.size()];
        // for (int i = 0; i < experienceRequirementsJsonArray.size(); i++) {
        // experienceRequirements[i] =
        // experienceRequirementsJsonArray.get(i).textValue();
        // }
        // }
        // }
        // if (rootJsonNode.has("preferredQualifications")) {
        // if (!rootJsonNode.get("preferredQualifications").asText().equals("null")) {
        // ArrayNode preferredQualificationsJsonArray = (ArrayNode)
        // rootJsonNode.get("preferredQualifications");
        // preferredQualifications = new
        // String[preferredQualificationsJsonArray.size()];
        // for (int i = 0; i < preferredQualificationsJsonArray.size(); i++) {
        // preferredQualifications[i] =
        // preferredQualificationsJsonArray.get(i).textValue();
        // }
        // }
        // }
        if (rootJsonNode.has("seniorityLevel")) {
            seniorityLevel = Job.SeniorityLevel.valueOf(rootJsonNode.get("seniorityLevel").asText());
        }
        if (rootJsonNode.has("experienceRequirements")) {
            experienceRequirements = rootJsonNode.get("experienceRequirements").asText();
        }
        if (rootJsonNode.has("workModel")) {
            workModel = Job.WorkModel.valueOf(rootJsonNode.get("workModel").asText());
        }
        if (rootJsonNode.has("exactPay")) {
            exactPay = rootJsonNode.get("exactPay").intValue();
        }
        if (rootJsonNode.has("minimumPay")) {
            minimumPay = rootJsonNode.get("minimumPay").intValue();
        }
        if (rootJsonNode.has("maximumPay")) {
            maximumPay = rootJsonNode.get("maximumPay").intValue();
        }
        if (rootJsonNode.has("payType")) {
            payType = Job.PayType.valueOf(rootJsonNode.get("payType").asText());
        }
        if (rootJsonNode.has("currencyType")) {
            currencyType = Job.CurrencyType.valueOf(rootJsonNode.get("currencyType").asText());
        }
        if (rootJsonNode.has("payFrequency")) {
            payFrequency = Job.PayFrequency.valueOf(rootJsonNode.get("payFrequency").asText());
        }
        if (rootJsonNode.has("additionalPay")) {
            if (!rootJsonNode.get("additionalPay").asText().equals("null")) {
                additionalPay = rootJsonNode.get("additionalPay").asText();
            }
        }
        if (rootJsonNode.has("numMinimumDaysInOffice")) {
            numMinimumDaysInOffice = rootJsonNode.get("numMinimumDaysInOffice").intValue();
        }
        if (rootJsonNode.has("location")) {
            if (!rootJsonNode.get("location").asText().equals("null")) {
                location = rootJsonNode.get("location").asText();
            }
        }
        if (rootJsonNode.has("recruitFrom")) {
            recruitFrom = Job.RecruitFrom.valueOf(rootJsonNode.get("recruitFrom").asText());
        }
        // if (rootJsonNode.has("scheduleDescription")) {
        // if (!rootJsonNode.get("scheduleDescription").asText().equals("null")) {
        // scheduleDescription = rootJsonNode.get("scheduleDescription").asText();
        // }
        // }
        if (rootJsonNode.has("permissionAllowRecruitersToRepost")) {
            permissionAllowRecruitersToRepost = rootJsonNode.get("permissionAllowRecruitersToRepost").asBoolean();
        }
        if (rootJsonNode.has("feeType")) {
            feeType = Job.FeeType.valueOf(rootJsonNode.get("feeType").asText());
        }
        if (rootJsonNode.has("feePercentage")) {
            feePercentage = rootJsonNode.get("feePercentage").asText();
        }
        if (rootJsonNode.has("feeFlatRate")) {
            feeFlatRate = rootJsonNode.get("feeFlatRate").intValue();
        }
        if (rootJsonNode.has("alternateTerms")) {
            alternateTerms = rootJsonNode.get("alternateTerms").asText();
        }
        if (rootJsonNode.has("clientSpecifiedTerms")) {
            clientSpecifiedTerms = rootJsonNode.get("clientSpecifiedTerms").asText();
        }
        if (rootJsonNode.has("creatorUserEmployeeId")) {
            creatorUserEmployeeId = rootJsonNode.get("creatorUserEmployeeId").longValue();
        }
        if (rootJsonNode.has("companyId")) {
            companyId = rootJsonNode.get("companyId").intValue();
        }
        if (rootJsonNode.has("createdAt")) {
            String createdAtStrn = rootJsonNode.get("createdAt").asText();
            if (!createdAtStrn.equals("null")) {
                createdAt = DateUtils.fromIso8601(createdAtStrn);
            }
        }
        if (rootJsonNode.has("deletedAt")) {
            String deletedAtStrn = rootJsonNode.get("deletedAt").asText();
            if (!deletedAtStrn.equals("null")) {
                deletedAt = DateUtils.fromIso8601(deletedAtStrn);
            }
        }
        return new Job(id, type, averageHoursPerWeek, overTimePay
        , numberOfOpenPositions, formType, relocationExpense, sponsorship, travelRequired, contractDuration, benefits
        , status, title, clientName, clientNameVisibility, descriptionHtml, descriptionKeywords,
                workModel, experienceRequirements, payType, exactPay, minimumPay, maximumPay, currencyType,
                payFrequency, additionalPay, seniorityLevel, numMinimumDaysInOffice, location, recruitFrom,
                permissionAllowRecruitersToRepost, feeType, feePercentage, feeFlatRate, alternateTerms,
                clientSpecifiedTerms,
                creatorUserEmployeeId, companyId, createdAt, deletedAt);
    }

}
