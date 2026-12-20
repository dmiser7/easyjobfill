package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.base.BackendConstants;
import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.model.Job;
import com.easyjobfill.backend.model.User;
import com.easyjobfill.backend.util.*;
import com.easyjobfill.backend.validation.JobValidator;
import org.json.JSONArray;
import org.json.JSONObject;

import javax.mail.MessagingException;
import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.*;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.Response;
import java.io.File;
import java.io.IOException;
import java.sql.*;
import java.util.Date;
import java.util.*;

import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.*;
import static com.easyjobfill.backend.rest.ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION;

/**
 * The jobs endpoint
 */
@Path("/jobs")
public class JobsEndpoint {
    private static final Logger LOGGER = new Logger(JobsEndpoint.class);
    private static final int AUTO_CLOSE_JOBS_AFTER_DAYS = 60;
    // Office 365 rejects a single message addressed to too many recipients with
    // "452 4.5.3 Too many recipients", so the new-job notification is BCC'd to recruiters
    // in batches of this size, with a short pause between batches to respect send throttling.
    private static final int EMAIL_RECIPIENT_BATCH_SIZE = 50;
    private static final long EMAIL_BATCH_DELAY_MS = 2000L;

    /**
     * Add a job request.
     */
    @POST
    @Path("/{userId}/{userAccountType: (recruiter|employee|search_firm)}")
    @Consumes("application/json")
    @Produces("application/json")
    public Response addJobRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
            @PathParam("userId") long userId,
            @PathParam("userAccountType") String userAccountTypeStrn,
            Job job) {
        LOGGER.trace("Endpoint: addJobRequest");
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        }

        List<JobValidator.Error> vldtErrorList = JobValidator.validate(job);
        if (vldtErrorList.size() > 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    EndpointsUtils.ResourceValidationUtils
                                            .createResourceValidationErrorsResponseMessage(ENDPOINT_TYPE.JOBS,
                                                    vldtErrorList))));
        }

        JSONObject companyJsonObje;
        List<String> recruiterEmailAddressList = new ArrayList<>();
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try (Connection conn = SQLManager.getConnection(false)) {
            String tableName = null;
            if (userAccountType == User.AccountType.EMPLOYEE) {
                tableName = DbConstants.SQL.Users.TBL_USER_EMPLOYEE;
            } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                tableName = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM;
            }
            prepStmt = conn.prepareStatement("SELECT id FROM " + tableName + " WHERE id = ?");
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();
            if (!reslSet.next()) {
                conn.commit();
            }

            companyJsonObje = CompaniesEndpoint.executeGetCompanyByUserIdQuery(conn, userAccountType, userId);

            prepStmt = conn.prepareStatement("INSERT INTO " + DbConstants.SQL.Jobs.TBL_JOB +
                    " (type,form_type, average_hours_per_week,overtime_pay, number_of_open_positions, relocation_expense, "
                    +
                    "sponsorship, travel_required, contract_duration, benefits, "
                    +
                    "company_id,status,title,client_name,client_name_visibility,description_html,seniority_level,work_model,"
                    +
                    "experience_requirements, pay_type, exact_pay, minimum_pay, maximum_pay, currency_type, pay_frequency, "
                    +
                    "additional_pay, num_minimum_days_in_office,location,recruit_from,permission_allow_recruiters_to_repost," +
                    "fee_type,fee_percentage,fee_flat_rate,alternate_terms,client_specified_terms," +
                    "creator_user_" + userAccountType.toString().toLowerCase() + "_id," +
                    "created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
            int index = 1;
            Date currDate = new Date();
            prepStmt.setObject(index++, job.getType().toString().toLowerCase(), java.sql.Types.OTHER);
            prepStmt.setObject(index++, job.getFormType().toString().toLowerCase(), java.sql.Types.OTHER);
            prepStmt.setString(index++, job.getAverageHoursPerWeek());
            prepStmt.setBoolean(index++, job.getOverTimePay());
            prepStmt.setInt(index++, job.getNumberOfOpenPositions());
            prepStmt.setString(index++, job.getRelocationExpense());
            prepStmt.setBoolean(index++, job.getSponsorship());
            prepStmt.setBoolean(index++, job.getTravelRequired());
            prepStmt.setString(index++, job.getContractDuration());
            prepStmt.setBoolean(index++, job.getBenefits());

            prepStmt.setInt(index++, companyJsonObje.getInt("id"));
            prepStmt.setObject(index++, "open", java.sql.Types.OTHER);
            prepStmt.setString(index++, job.getTitle());
            prepStmt.setString(index++, job.getClientName());
            prepStmt.setBoolean(index++, job.getClientNameVisibility());
            prepStmt.setString(index++, job.getDescriptionHtml());
            // prepStmt.setArray(index++, conn.createArrayOf("VARCHAR",
            // job.getExperienceRequirements()));
            // prepStmt.setArray(index++, conn.createArrayOf("VARCHAR",
            // job.getPreferredQualifications()));
            prepStmt.setObject(index++, job.getSeniorityLevel().toString().toLowerCase(), java.sql.Types.OTHER);
            prepStmt.setObject(index++, job.getWorkModel().toString().toLowerCase(), java.sql.Types.OTHER);
            prepStmt.setString(index++, job.getExperienceRequirements());
            prepStmt.setObject(index++, job.getPayType().toString().toLowerCase(), java.sql.Types.OTHER);
            prepStmt.setInt(index++, job.getExactPay());
            prepStmt.setInt(index++, job.getMinimumPay());
            prepStmt.setInt(index++, job.getMaximumPay());
            prepStmt.setObject(index++, job.getCurrencyType().toString().toLowerCase(), java.sql.Types.OTHER);
            prepStmt.setObject(index++, job.getPayFrequency().toString().toLowerCase(), java.sql.Types.OTHER);
            prepStmt.setString(index++, job.getAdditionalPay());
            prepStmt.setInt(index++, job.getNumMinimumDaysInOffice());
            prepStmt.setString(index++, job.getLocation());
            prepStmt.setObject(index++, job.getRecruitFrom().toString().toLowerCase(), java.sql.Types.OTHER);
            // prepStmt.setString(index++, job.getScheduleDescription());
            prepStmt.setBoolean(index++, job.getPermissionAllowRecruitersToRepost());
            prepStmt.setObject(index++, job.getFeeType().toString().toLowerCase(), java.sql.Types.OTHER);
            prepStmt.setString(index++, job.getFeePercentage());
            prepStmt.setInt(index++, job.getFeeFlatRate());
            prepStmt.setString(index++, job.getAlternateTerms());
            prepStmt.setString(index++, job.getClientSpecifiedTerms());
            prepStmt.setLong(index++, userId);
            prepStmt.setTimestamp(index++, new Timestamp(currDate.getTime()), DateUtils.getUTCCalendar());
            prepStmt.executeUpdate();

            if (userAccountType == User.AccountType.EMPLOYEE) {
                tableName = DbConstants.SQL.Users.TBL_USER_EMPLOYEE_LOG;
            } else if (userAccountType == User.AccountType.SEARCH_FIRM) {
                tableName = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM_LOG;
            }
            prepStmt = conn.prepareStatement("UPDATE " + tableName + " SET created_job_at = ? WHERE user_id = ?");
            prepStmt.setTimestamp(1, new Timestamp(currDate.getTime()), DateUtils.getUTCCalendar());
            prepStmt.setLong(2, userId);
            prepStmt.executeUpdate();

            prepStmt = conn.prepareStatement("SELECT email_address FROM " + DbConstants.SQL.Users.TBL_USER_RECRUITER
                    + " WHERE deleted_at IS NULL");
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                recruiterEmailAddressList.add(reslSet.getString("email_address"));
            }

            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in addJobRequest(): {}", e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }

        if (recruiterEmailAddressList.size() > 0) {
            RestApplication.EXECUTOR_SERVICE.submit(new Runnable() {
                public void run() {
                    String subj = "New Job Added";
                    String htmlFilePath = BackendConstants.PROJECT_REMOTE_SERVER_DATA_APP_PUBLIC_HTML_DIRECTORY
                            + "/notifications-email-template.html";
                    String bodyText = "A new job has been added for company " + companyJsonObje.getString("name") +
                            "<br><br>Title: " + job.getTitle();
                    int totalRecipients = recruiterEmailAddressList.size();
                    // Send in batches so one oversized BCC list can't cause Office 365 to
                    // reject the whole notification. Each batch is logged independently, so a
                    // single failing batch does not prevent the remaining batches from sending.
                    for (int batchStart = 0; batchStart < totalRecipients; batchStart += EMAIL_RECIPIENT_BATCH_SIZE) {
                        int batchEnd = Math.min(batchStart + EMAIL_RECIPIENT_BATCH_SIZE, totalRecipients);
                        List<String> batch = new ArrayList<>(
                                recruiterEmailAddressList.subList(batchStart, batchEnd));
                        try {
                            EmailUtils.sendEmail(null, batch, subj, new File(htmlFilePath),
                                    "New Job Added", bodyText);
                        } catch (IOException e) {
                            LOGGER.error("Failed to open file \"" + htmlFilePath + "\" in #addJobRequest(): {}",
                                    e.toString());
                        } catch (MessagingException e) {
                            LOGGER.error("Failed to send new job email to recipients " + batchStart + "-" +
                                    (batchEnd - 1) + " in #addJobRequest(): {}", e.toString());
                        }
                        // Pause between batches (but not after the last one) to respect Office 365
                        // send-rate throttling.
                        if (batchEnd < totalRecipients) {
                            try {
                                Thread.sleep(EMAIL_BATCH_DELAY_MS);
                            } catch (InterruptedException e) {
                                Thread.currentThread().interrupt();
                                break;
                            }
                        }
                    }
                }
            });
        }

        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("status", "OK");
        rootJsonObje.put("message", "Job added.");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    /**
     * Get the jobs within the last N days request.
     */
    @GET
    @Path("/last_n_days/{lastNDays}/{userId}/{userAccountType: (recruiter|employee|search_firm)}")
    @Consumes("application/json")
    @Produces("application/json")
    public Response getJobsWithinWithinLastNDaysRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
            @PathParam("lastNDays") int lastNDays,
            @PathParam("userId") long userId,
            @PathParam("userAccountType") String userAccountTypeStrn) {
        LOGGER.trace("Endpoint: getJobsWithinLastNDaysRequest");
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        } else if (lastNDays == 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Get jobs within last N days request: Parameter \"lastNDays\" not set.")));
        }

        try (Connection conn = SQLManager.getConnection(true)) {
            executeAutoCloseOldJobsQuery(conn, AUTO_CLOSE_JOBS_AFTER_DAYS);
            JSONArray jobsJsonArray = executeGetJobsWithinLastNDaysQuery(conn, lastNDays);
            HashMap<Integer, JSONObject> companyIdCompanyJsonObjectMap = new HashMap<Integer, JSONObject>();
            for (int i = 0; i < jobsJsonArray.length(); i++) {
                JSONObject jobJsonObje = jobsJsonArray.getJSONObject(i);

                JSONObject jobJsonObjeCompanyJsonObje = jobJsonObje.getJSONObject("company");
                int jobJsonObjeCompanyId = jobJsonObjeCompanyJsonObje.getInt("id");
                if (!companyIdCompanyJsonObjectMap.containsKey(jobJsonObjeCompanyId)) {
                    companyIdCompanyJsonObjectMap.put(jobJsonObjeCompanyId, jobJsonObjeCompanyJsonObje);
                }

                JSONArray candtsJsonArray = CandidatesEndpoint.executeGetCandidatesByJobIdQuery(conn,
                        jobJsonObje.getLong("id"));
                jobJsonObje.put("candidates", candtsJsonArray);
            }

            JSONObject rootJsonObje = new JSONObject();
            rootJsonObje.put("jobs", jobsJsonArray);
            rootJsonObje.put("companies",
                    MapUtils.ExtractUtils.extractAllValuesToJsonArray(companyIdCompanyJsonObjectMap));
            rootJsonObje.put("userId", userId);
            return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in getJobsWithinLastNDaysRequest(): {}", e.toString())));
        }
    }

    /**
     * Get jobs by company ID request.
     */
    @GET
    @Path("/by_company_id/{companyId}/{userId}/{userAccountType: (recruiter|employee|search_firm)}")
    @Consumes("application/json")
    @Produces("application/json")
    public Response getJobsByCompanyIdRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
            @PathParam("companyId") int companyId,
            @PathParam("userId") long userId,
            @PathParam("userAccountType") String userAccountTypeStrn) {
        LOGGER.trace("Endpoint: getJobsByCompanyIdRequest");
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        } else if (companyId == 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Get jobs by company ID request: Parameter \"companyId\" not set.")));
        }

        try (Connection conn = SQLManager.getConnection(true)) {
            executeAutoCloseOldJobsQuery(conn, AUTO_CLOSE_JOBS_AFTER_DAYS);
            JSONArray jobsJsonArray = executeGetJobsForCompanyIdsQuery(conn, new int[] { companyId });
            HashMap<Integer, JSONObject> companyIdCompanyJsonObjectMap = new HashMap<Integer, JSONObject>();
            for (int i = 0; i < jobsJsonArray.length(); i++) {
                JSONObject jobJsonObje = jobsJsonArray.getJSONObject(i);

                JSONObject jobJsonObjeCompanyJsonObje = jobJsonObje.getJSONObject("company");
                int jobJsonObjeCompanyId = jobJsonObjeCompanyJsonObje.getInt("id");
                if (!companyIdCompanyJsonObjectMap.containsKey(jobJsonObjeCompanyId)) {
                    companyIdCompanyJsonObjectMap.put(jobJsonObjeCompanyId, jobJsonObjeCompanyJsonObje);
                }

                JSONArray candtsJsonArray = CandidatesEndpoint.executeGetCandidatesByJobIdQuery(conn,
                        jobJsonObje.getLong("id"));
                jobJsonObje.put("candidates", candtsJsonArray);
            }

            JSONObject rootJsonObje = new JSONObject();
            rootJsonObje.put("jobs", jobsJsonArray);
            // Note: If you add a HashMap directly to a JSONObject, it will create a JSON
            // object with key value pairs,
            // and in this case, the key is the company ID.
            rootJsonObje.put("companies",
                    MapUtils.ExtractUtils.extractAllValuesToJsonArray(companyIdCompanyJsonObjectMap));
            rootJsonObje.put("userId", userId);
            return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in getJobsByCompanyIdRequest(): {}", e.toString())));
        }
    }

    /**
     * Get a job request.
     */
    /*
     * @GET @Path("/{jobId}/{userId}/{userAccountType: (recruiter|employee|search_firm)}"
     * )
     * 
     * @Consumes("application/json") @Produces("application/json")
     * public Response getJobRequest(@Context HttpServletRequest reqs, @Context
     * HttpHeaders hh,
     * 
     * @PathParam("jobId") long jobId,
     * 
     * @PathParam("userId") long userId,
     * 
     * @PathParam("userAccountType") String userAccountTypeStrn) {
     * LOGGER.trace("Endpoint: getJobRequest");
     * User.AccountType userAccountType =
     * User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
     * if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId,
     * userAccountType)) {
     * return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
     * EndpointsResponseProcessor.
     * processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
     * new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
     * } else if (jobId == 0) {
     * return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
     * EndpointsResponseProcessor.
     * processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
     * new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
     * "Get job request: Parameter \"jobId\" not set.")));
     * }
     * 
     * JSONObject rootJsonObje = new JSONObject();
     * try (Connection conn = SQLManager.getConnection(true)) {
     * JSONObject jobJsonObje = executeGetJobQuery(conn, jobId);
     * if (jobJsonObje != null) {
     * rootJsonObje.put("job", jobJsonObje);
     * return
     * EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje
     * );
     * }
     * } catch (SQLException e) {
     * return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
     * new CommonResponseBody(new
     * ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
     * "Failed to execute query in getJobRequest(): {}", e.toString())));
     * }
     * return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
     * new CommonResponseBody(new
     * ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
     * "job with ID \"{}\" not found.", jobId)));
     * }
     */

    /**
     * Update a job request.
     * 
     * @param userId The ID of the user updating the job
     * @param newJob The updated job
     */
    @PUT
    @Path("/{jobId}/{userId}/{userAccountType: (recruiter|employee|search_firm)}/update")
    @Produces("application/json")
    public Response updateJobRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
            @PathParam("jobId") long jobId,
            @PathParam("userId") long userId,
            @PathParam("userAccountType") String userAccountTypeStrn,
            Job newJob) {
        LOGGER.trace("Endpoint: updateJobRequest");
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        }

        List<JobValidator.Error> vldtErrorList = JobValidator.validate(newJob);
        if (vldtErrorList.size() > 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    EndpointsUtils.ResourceValidationUtils
                                            .createResourceValidationErrorsResponseMessage(ENDPOINT_TYPE.JOBS,
                                                    vldtErrorList))));
        }

        PreparedStatement prepStmt = null;
        try (Connection conn = SQLManager.getConnection(false)) {
            JSONObject jobJsonObje = executeGetJobByIdQuery(conn, jobId, true);
            if (jobJsonObje == null) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs,
                                hh,
                                new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                        "Job with ID \"{}\" not found.", jobId)));
            }

            prepStmt = conn.prepareStatement("UPDATE " + DbConstants.SQL.Jobs.TBL_JOB +
                    " SET created_at = ?, type = ?, form_type = ?, average_hours_per_week = ?,overtime_pay = ?, number_of_open_positions = ?, relocation_expense = ?,"
                    + 
                    "sponsorship= ?, travel_required= ?, contract_duration= ?, benefits= ?,"
                    +
                    "title = ?, client_name = ?, client_name_visibility = ?, description_html = ?," +
                    " seniority_level = ?, work_model = ?, experience_requirements = ?, pay_type = ?, " +
                    " exact_pay = ?, minimum_pay = ?, maximum_pay = ?, currency_type = ?, pay_frequency = ?, " +
                    " additional_pay = ?, num_minimum_days_in_office = ?, location = ?, recruit_from = ?, " +
                    " permission_allow_recruiters_to_repost = ?, fee_type = ?, fee_percentage = ?, fee_flat_rate = ?, "
                    +
                    " alternate_terms = ?, client_specified_terms = ?," +
                    " creator_user_" + userAccountType.toString().toLowerCase() + "_id = ? WHERE id = ?");
            int index = 1;
            Date currDate = new Date();
            prepStmt.setTimestamp(index++, new Timestamp(currDate.getTime()), DateUtils.getUTCCalendar());
            prepStmt.setObject(index++, newJob.getType().toString().toLowerCase(), java.sql.Types.OTHER);
            prepStmt.setObject(index++, newJob.getFormType().toString().toLowerCase(), java.sql.Types.OTHER);
            prepStmt.setString(index++, newJob.getAverageHoursPerWeek());
            prepStmt.setBoolean(index++, newJob.getOverTimePay());
            prepStmt.setInt(index++, newJob.getNumberOfOpenPositions());
            prepStmt.setString(index++, newJob.getRelocationExpense());
            prepStmt.setBoolean(index++, newJob.getSponsorship());
            prepStmt.setBoolean(index++, newJob.getTravelRequired());
            prepStmt.setString(index++, newJob.getContractDuration());
            prepStmt.setBoolean(index++, newJob.getBenefits());
            prepStmt.setString(index++, newJob.getTitle());
            prepStmt.setString(index++, newJob.getClientName());
            prepStmt.setBoolean(index++, newJob.getClientNameVisibility());
            prepStmt.setString(index++, newJob.getDescriptionHtml());
            // prepStmt.setArray(index++, conn.createArrayOf("VARCHAR",
            // newJob.getExperienceRequirements()));
            // prepStmt.setArray(index++, conn.createArrayOf("VARCHAR",
            // newJob.getPreferredQualifications()));
            prepStmt.setObject(index++, newJob.getSeniorityLevel().toString().toLowerCase(), java.sql.Types.OTHER);
            prepStmt.setObject(index++, newJob.getWorkModel().toString().toLowerCase(), java.sql.Types.OTHER);

            prepStmt.setObject(index++, newJob.getExperienceRequirements());
            prepStmt.setObject(index++, newJob.getPayType().toString().toLowerCase(), java.sql.Types.OTHER);
            prepStmt.setObject(index++, newJob.getExactPay());
            prepStmt.setObject(index++, newJob.getMinimumPay());
            prepStmt.setObject(index++, newJob.getMaximumPay());
            prepStmt.setObject(index++, newJob.getCurrencyType().toString().toLowerCase(), java.sql.Types.OTHER);
            prepStmt.setObject(index++, newJob.getPayFrequency().toString().toLowerCase(), java.sql.Types.OTHER);
            prepStmt.setString(index++, newJob.getAdditionalPay());
            prepStmt.setInt(index++, newJob.getNumMinimumDaysInOffice());
            prepStmt.setString(index++, newJob.getLocation());
            prepStmt.setObject(index++, newJob.getRecruitFrom().toString().toLowerCase(), java.sql.Types.OTHER);
            // prepStmt.setString(index++, newJob.getScheduleDescription());
            prepStmt.setBoolean(index++, newJob.getPermissionAllowRecruitersToRepost());
            prepStmt.setObject(index++, newJob.getFeeType().toString().toLowerCase(), java.sql.Types.OTHER);
            prepStmt.setString(index++, newJob.getFeePercentage());
            prepStmt.setInt(index++, newJob.getFeeFlatRate());
            prepStmt.setString(index++, newJob.getAlternateTerms());
            prepStmt.setString(index++, newJob.getClientSpecifiedTerms());
            prepStmt.setLong(index++, userId);
            prepStmt.setLong(index++, jobId);
            prepStmt.executeUpdate();

            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in #updateJobRequest(): {}", e.toString())));
        } finally {
            SQLManager.closeQuietly(prepStmt);
        }

        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("status", "OK");
        rootJsonObje.put("message", "Job updated.");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    /**
     * Close a job request.
     */
    @POST
    @Path("/{jobId}/{userId}/{userAccountType: (employee|search_firm)}/close")
    @Consumes("application/json")
    @Produces("application/json")
    public Response closeJobRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
            @PathParam("jobId") long jobId,
            @PathParam("userId") long userId,
            @PathParam("userAccountType") String userAccountTypeStrn) {
        LOGGER.trace("Endpoint: closeJobRequest");
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        } else if (jobId == 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Close job request: Parameter \"jobId\" not set.")));
        }

        PreparedStatement prepStmt = null;
        try (Connection conn = SQLManager.getConnection(false)) {
            JSONObject jobJsonObje = executeGetJobByIdQuery(conn, jobId, true);
            if (jobJsonObje == null) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs,
                                hh,
                                new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                        "Job with ID \"{}\" not found.", jobId)));
            }

            Timestamp closedAt = new Timestamp(System.currentTimeMillis());

            prepStmt = conn.prepareStatement(
                    "UPDATE " + DbConstants.SQL.Jobs.TBL_JOB + " SET status = ?, closed_at = ? WHERE id = ?");
            prepStmt.setObject(1, "closed", java.sql.Types.OTHER);
            prepStmt.setTimestamp(2, closedAt, DateUtils.getUTCCalendar());
            prepStmt.setLong(3, jobId);

            prepStmt.executeUpdate();

            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in closeJobRequest(): {}", e.toString())));
        } finally {
            SQLManager.closeQuietly(prepStmt);
        }
        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("status", "OK");
        rootJsonObje.put("message", "Job with ID \"" + jobId + "\" closed.");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    /**
     * Reopen a job request.
     */
    @POST
    @Path("/{jobId}/{userId}/{userAccountType: (employee|search_firm)}/reopen")
    @Consumes("application/json")
    @Produces("application/json")
    public Response reopenJobRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
            @PathParam("jobId") long jobId,
            @PathParam("userId") long userId,
            @PathParam("userAccountType") String userAccountTypeStrn) {
        LOGGER.trace("Endpoint: reopenJobRequest");
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        } else if (jobId == 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Close job request: Parameter \"jobId\" not set.")));
        }

        PreparedStatement prepStmt = null;
        try (Connection conn = SQLManager.getConnection(false)) {
            JSONObject jobJsonObje = executeGetJobByIdQuery(conn, jobId, true);
            if (jobJsonObje == null) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs,
                                hh,
                                new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                        "Job with ID \"{}\" not found.", jobId)));
            }

            prepStmt = conn.prepareStatement(
                    "UPDATE " + DbConstants.SQL.Jobs.TBL_JOB + " SET status = ? WHERE id = ?");
            prepStmt.setObject(1, "open", java.sql.Types.OTHER);
            prepStmt.setLong(2, jobId);

            prepStmt.executeUpdate();

            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in reopenJobRequest(): {}", e.toString())));
        } finally {
            SQLManager.closeQuietly(prepStmt);
        }
        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("status", "OK");
        rootJsonObje.put("message", "Job with ID \"" + jobId + "\" reopen.");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    /**
     * Same as {@link #executeGetJobsForCompanyIdsQuery(Connection, int[], boolean)}
     * except without closed jobs by
     * default.
     */
    public static JSONArray executeGetJobsForCompanyIdsQuery(Connection connection, int[] companyIds)
            throws SQLException {
        return executeGetJobsForCompanyIdsQuery(connection, companyIds, true);
    }

    /**
     * Execute the get jobs for company IDs query.
     * 
     * @param connection        The connection to use
     * @param companyIds        The ID sof the company to query jobs for
     * @param includeClosedJobs Whether to include closed jobs
     * @return The jobs JSON array or an array list if the user has none
     * @throws SQLException If the transaction failed
     */
    public static JSONArray executeGetJobsForCompanyIdsQuery(Connection connection, int[] companyIds,
            boolean includeClosedJobs) throws SQLException {
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        JSONArray jobsJsonArray;
        try {
            StringBuilder sqlInValues = new StringBuilder();
            for (int companyId : companyIds) {
                sqlInValues.append(companyId);
                sqlInValues.append(",");
            }
            sqlInValues.deleteCharAt(sqlInValues.length() - 1);
            String whereClause = "( company_id IN (" + sqlInValues + ") )";
            whereClause += " AND status IN ('open'";
            if (includeClosedJobs) {
                whereClause += ",'paused','closed'";
            }
            whereClause += ")";
            // Here's the query statement to use if you want to do a JOIN on the
            // companies.company table. However, note
            // that some of the keys returned (like "id") will be duplicated within the JSON
            // object. This throws an
            // error when creating a JSONObject from that JSON string with the duplicates.
            // The only workaround would be
            // to use an alias in the SQL query for all the duplicate columns. However, even
            // then you still have to
            // manage several columns manually as the company table has several columns. As
            // a result, we query the
            // company table separately and then add it to the jobs JSON array.
            // "SELECT *," + jobTbl + ".id AS job_id," + jobTbl + ".created_at AS
            // job_created_at FROM " +
            // jobTbl + " JOIN " + compTbl + " ON company_id = " + compTbl + ".id WHERE " +
            // whereClause + " ORDER BY " + jobTbl + ".created_at DESC"
            jobsJsonArray = executeGetJobsAndJobCreatorUsersHelper(connection, whereClause);

            // We use a HashSet instead of a List to remove duplicates.
            HashSet<Integer> compIdHashSet = new HashSet<>(
                    JsonUtils.ExtractUtils.extractNodeValuesFromJsonObjects(jobsJsonArray, "companyId"));
            JSONArray companiesJsonArray = CompaniesEndpoint.executeGetCompaniesByIdsQuery(connection, compIdHashSet);
            for (int i = 0; i < jobsJsonArray.length(); i++) {
                JSONObject jobJsonObje = jobsJsonArray.getJSONObject(i);
                for (int j = 0; j < companiesJsonArray.length(); j++) {
                    JSONObject compJsonObje = companiesJsonArray.getJSONObject(j);
                    if (compJsonObje.getInt("id") == jobJsonObje.getInt("companyId")) {
                        jobJsonObje.put("company", compJsonObje);
                        jobJsonObje.remove("companyId");
                        break;
                    }

                }
            }
        } catch (SQLException e) {
            throw new SQLException(
                    "Failed to execute get jobs or companies query in #executeGetJobsForCompanyIdsQuery(): " + e);
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        return jobsJsonArray;
    }

    /**
     * Auto-close any job whose created_at is older than daysOld and has never been closed before.
     * Sets status='closed' and closed_at=now_utc(). The closed_at IS NULL guard ensures a job that
     * was manually re-opened (which leaves closed_at set) won't be auto-closed again.
     */
    public static int executeAutoCloseOldJobsQuery(Connection connection, int daysOld) throws SQLException {
        long thresholdMillis = System.currentTimeMillis() - (long) TimeUnits.ONE_DAY * daysOld;
        try (PreparedStatement prepStmt = connection.prepareStatement(
                "UPDATE " + DbConstants.SQL.Jobs.TBL_JOB +
                " SET status = 'closed', closed_at = now_utc()" +
                " WHERE status IN ('open', 'paused') AND closed_at IS NULL AND created_at < ?")) {
            prepStmt.setTimestamp(1, new Timestamp(thresholdMillis), DateUtils.getUTCCalendar());
            return prepStmt.executeUpdate();
        }
    }

    /**
     * Same as {@link #executeGetJobsWithinLastNDaysQuery(Connection, int, boolean)}
     * except without closed jobs by
     * default.
     */
    public static JSONArray executeGetJobsWithinLastNDaysQuery(Connection connection, int lastNDays)
            throws SQLException {
        return executeGetJobsWithinLastNDaysQuery(connection, lastNDays, true);
    }

    /**
     * Execute the get jobs within the last N days query.
     * 
     * @param connection        The connection to use
     * @param lastNDays         The number of days
     * @param includeClosedJobs Whether to include closed jobs
     * @return The jobs JSON array or an array list if the user has none
     * @throws SQLException If the transaction failed
     */
    public static JSONArray executeGetJobsWithinLastNDaysQuery(Connection connection, int lastNDays,
            boolean includeClosedJobs) throws SQLException {
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        JSONArray jobsJsonArray;
        try {
            long lastNMills = (long) TimeUnits.ONE_DAY * lastNDays;
            long timeDelta = System.currentTimeMillis() - lastNMills;
            Date startFromDate = new Date(timeDelta);

            String whereClause = DbConstants.SQL.Jobs.TBL_JOB + ".created_at > '"
                    + DateUtils.toIso8601NoMillis(startFromDate) + "'";
            whereClause += " AND status IN ('open'";
            if (includeClosedJobs) {
                whereClause += ",'closed'";
            }
            whereClause += ")";
            jobsJsonArray = executeGetJobsAndJobCreatorUsersHelper(connection, whereClause);

            // We use a HashSet instead of a List to remove duplicates.
            HashSet<Integer> compIdHashSet = new HashSet<>(
                    JsonUtils.ExtractUtils.extractNodeValuesFromJsonObjects(jobsJsonArray, "companyId"));
            JSONArray companiesJsonArray = CompaniesEndpoint.executeGetCompaniesByIdsQuery(connection, compIdHashSet);
            for (int i = 0; i < jobsJsonArray.length(); i++) {
                JSONObject jobJsonObje = jobsJsonArray.getJSONObject(i);
                for (int j = 0; j < companiesJsonArray.length(); j++) {
                    JSONObject compJsonObje = companiesJsonArray.getJSONObject(j);
                    if (compJsonObje.getInt("id") == jobJsonObje.getInt("companyId")) {
                        jobJsonObje.put("company", compJsonObje);
                        jobJsonObje.remove("companyId");
                        break;
                    }

                }
            }
        } catch (SQLException e) {
            throw new SQLException(
                    "Failed to execute get jobs or companies query in #executeGetJobsWithinLastNDaysQuery(): " + e);
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        return jobsJsonArray;
    }

    private static JSONArray executeGetJobsAndJobCreatorUsersHelper(Connection connection, String jobsQueryWhereClause)
            throws SQLException {
        JSONArray jobsJsonArray = new JSONArray();
        PreparedStatement prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM " +
                "(SELECT * FROM " + DbConstants.SQL.Jobs.TBL_JOB + " WHERE " + jobsQueryWhereClause
                + " ORDER BY created_at DESC) sq;");
        ResultSet reslSet = prepStmt.executeQuery();
        HashSet<Long> userEmployeeIdHashSet = new HashSet<>();
        HashSet<Long> userSearchFirmIdHashSet = new HashSet<>();
        while (reslSet.next()) {
            JSONObject jobJsonObje = new JSONObject(reslSet.getString(1));
            jobJsonObje = finalizeJobJsonObject(jobJsonObje);
            jobsJsonArray.put(jobJsonObje);

            if (!jobJsonObje.isNull("creatorUserEmployeeId")) {
                userEmployeeIdHashSet.add(jobJsonObje.getLong("creatorUserEmployeeId"));
            } else if (!jobJsonObje.isNull("creatorUserSearchFirmId")) {
                userSearchFirmIdHashSet.add(jobJsonObje.getLong("creatorUserSearchFirmId"));
            }
        }

        if (jobsJsonArray.length() == 0) {
            return jobsJsonArray;
        }

        HashMap<Long, JSONObject> userEmployeeIdUserJsobObjeMap = new HashMap<>();
        StringBuilder sqlUserEmployeeIds = new StringBuilder();
        for (long userId : userEmployeeIdHashSet) {
            sqlUserEmployeeIds.append(userId).append(",");
        }
        if (sqlUserEmployeeIds.length() > 0) {
            sqlUserEmployeeIds.deleteCharAt(sqlUserEmployeeIds.length() - 1);
            String tableName = DbConstants.SQL.Users.TBL_USER_EMPLOYEE;
            prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM " +
                    "(SELECT " + tableName + ".id AS user_id," + tableName + ".first_name," + tableName + ".last_name,"
                    +
                    tableName + ".email_address," + tableName + ".phone_number" +
                    " FROM " + tableName + " WHERE id IN (" + sqlUserEmployeeIds + ")) sq;");
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                JSONObject userJsonObje = new JSONObject(reslSet.getString(1));
                userJsonObje = finalizeJobUserJsonObject(userJsonObje);
                userEmployeeIdUserJsobObjeMap.put(userJsonObje.getLong("id"), userJsonObje);
            }
        }
        HashMap<Long, JSONObject> userSearchFirmIdUserJsobObjeMap = new HashMap<>();
        StringBuilder sqlUserSearchFirmIds = new StringBuilder();
        for (long userId : userSearchFirmIdHashSet) {
            sqlUserSearchFirmIds.append(userId).append(",");
        }
        if (sqlUserSearchFirmIds.length() > 0) {
            sqlUserSearchFirmIds.deleteCharAt(sqlUserSearchFirmIds.length() - 1);
            String tableName = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM;
            prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM " +
                    "(SELECT " + tableName + ".id AS user_id," + tableName + ".first_name," + tableName + ".last_name,"
                    +
                    tableName + ".email_address," + tableName + ".phone_number" +
                    " FROM " + tableName + " WHERE id IN (" + sqlUserSearchFirmIds + ")) sq;");
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                JSONObject userJsonObje = new JSONObject(reslSet.getString(1));
                userJsonObje = finalizeJobUserJsonObject(userJsonObje);
                userSearchFirmIdUserJsobObjeMap.put(userJsonObje.getLong("id"), userJsonObje);
            }
        }

        for (int i = 0; i < jobsJsonArray.length(); i++) {
            JSONObject jobJsonObje = jobsJsonArray.getJSONObject(i);
            if (!jobJsonObje.isNull("creatorUserEmployeeId")) {
                jobJsonObje.put("creatorUser",
                        userEmployeeIdUserJsobObjeMap.get(jobJsonObje.getLong("creatorUserEmployeeId")));
            } else if (!jobJsonObje.isNull("creatorUserSearchFirmId")) {
                jobJsonObje.put("creatorUser",
                        userSearchFirmIdUserJsobObjeMap.get(jobJsonObje.getLong("creatorUserSearchFirmId")));
            }

            jobJsonObje.remove("creatorUserEmployeeId");
            jobJsonObje.remove("creatorUserSearchFirmId");
        }
        return jobsJsonArray;
    }

    /**
     * Same as {@link #executeGetJobByIdQuery(Connection, long, boolean)} except
     * without a deleted jobs by
     * default.
     */
    protected static JSONObject executeGetJobByIdQuery(Connection connection, long jobId) throws SQLException {
        return executeGetJobByIdQuery(connection, jobId, false);
    }

    /**
     * Execute the get job query.
     * 
     * @param connection        The connection to use
     * @param jobId             The ID of the job to query against
     * @param includeClosedJobs Whether to include closed jobs in the search
     * @return The life JSON object or null if the job was not found
     * @throws SQLException If the transaction failed
     */
    protected static JSONObject executeGetJobByIdQuery(Connection connection, long jobId, boolean includeClosedJobs)
            throws SQLException {
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try {
            String whereClause = DbConstants.SQL.Jobs.TBL_JOB + ".id = ?";
            whereClause += " AND status IN ('open'";
            if (includeClosedJobs) {
                whereClause += ",'closed'";
            }
            whereClause += ")";
            prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM " +
                    "(SELECT * FROM " + DbConstants.SQL.Jobs.TBL_JOB + " WHERE " + whereClause + ") sq;");
            prepStmt.setLong(1, jobId);
            reslSet = prepStmt.executeQuery();
            JSONObject jobJsonObje;
            if (reslSet.next()) {
                jobJsonObje = new JSONObject(reslSet.getString(1));
                jobJsonObje = finalizeJobJsonObject(jobJsonObje);
            } else {
                return null;
            }

            String tableName = null;
            long userId = 0;
            if (!jobJsonObje.isNull("creatorUserEmployeeId")) {
                tableName = DbConstants.SQL.Users.TBL_USER_EMPLOYEE;
                userId = jobJsonObje.getLong("creatorUserEmployeeId");
            } else if (!jobJsonObje.isNull("creatorUserSearchFirmId")) {
                tableName = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM;
                userId = jobJsonObje.getLong("creatorUserSearchFirmId");
            }
            prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM " +
                    "(SELECT " + tableName + ".id AS user_id," + tableName + ".first_name," + tableName + ".last_name,"
                    +
                    tableName + ".email_address," + tableName + ".phone_number" +
                    " FROM " + tableName + " WHERE id = ?) sq;");
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();
            if (reslSet.next()) {
                JSONObject userJsonObje = new JSONObject(reslSet.getString(1));
                userJsonObje = finalizeJobUserJsonObject(userJsonObje);
                jobJsonObje.put("creatorUser", userJsonObje);
                return jobJsonObje;
            }
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        return null;
    }

    /**
     * Finalize a job JSON object.
     */
    private static JSONObject finalizeJobJsonObject(JSONObject reslSetJsonObject) {
        String createdAtStrn = reslSetJsonObject.getString("created_at");
        reslSetJsonObject.put("created_at", createdAtStrn.replace("+00:00", "Z"));
        if (!reslSetJsonObject.isNull("closed_at")) {
            String deletedAtStrn = reslSetJsonObject.getString("closed_at");
            reslSetJsonObject.put("closed_at", deletedAtStrn.replace("+00:00", "Z"));
        }
        reslSetJsonObject.put("type",
                StringUtils.FormatUtils.formatStringToCamelCase(reslSetJsonObject.getString("type")));
        reslSetJsonObject.put("status",
                StringUtils.FormatUtils.formatStringToCamelCase(reslSetJsonObject.getString("status")));
        reslSetJsonObject.put("workModel",
                StringUtils.FormatUtils.formatStringToCamelCase(reslSetJsonObject.getString("work_model")));
        reslSetJsonObject.remove("work_model");
        // "description_keywords" is not use in the app currently, but it is kept in the
        // database in case it is needed
        // in the future.
        reslSetJsonObject.remove("description_keywords");

        JsonUtils.FormatUtils.formatKeysToCamelCase(reslSetJsonObject);
        return reslSetJsonObject;
    }

    /**
     * Finalize a job user JSON object.
     */
    private static JSONObject finalizeJobUserJsonObject(JSONObject reslSetJsonObject) {
        JSONObject creatorUserJsonObje = new JSONObject();
        creatorUserJsonObje.put("id", reslSetJsonObject.getLong("user_id"));
        creatorUserJsonObje.put("firstName", reslSetJsonObject.getString("first_name"));
        creatorUserJsonObje.put("lastName", reslSetJsonObject.getString("last_name"));
        creatorUserJsonObje.put("emailAddress", reslSetJsonObject.getString("email_address"));
        creatorUserJsonObje.put("phoneNumber", reslSetJsonObject.isNull("phone_number") ? JSONObject.NULL
                : reslSetJsonObject.getString("phone_number"));
        return JsonUtils.FormatUtils.formatKeysToCamelCase(creatorUserJsonObje);
    }

}
