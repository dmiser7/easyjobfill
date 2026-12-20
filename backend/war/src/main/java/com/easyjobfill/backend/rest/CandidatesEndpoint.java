package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.base.BackendConstants;
import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.model.Candidate;
import com.easyjobfill.backend.model.User;
import com.easyjobfill.backend.util.*;
import com.easyjobfill.backend.validation.CandidateValidator;
import org.apache.commons.io.IOUtils;
import org.jboss.resteasy.plugins.providers.multipart.InputPart;
import org.jboss.resteasy.plugins.providers.multipart.MultipartFormDataInput;
import org.json.JSONArray;
import org.json.JSONObject;

import javax.mail.MessagingException;
import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.*;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.MultivaluedMap;
import javax.ws.rs.core.Response;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.sql.*;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static com.easyjobfill.backend.rest.ClientFatalEndpointsRequestError.TYPE.*;
import static com.easyjobfill.backend.rest.ServerFatalEndpointsRequestError.TYPE.DATABASE_TRANSACTION;

/**
 * The candidates endpoint
 */
@Path("/candidates")
public class CandidatesEndpoint {
    private static final Logger LOGGER = new Logger(CandidatesEndpoint.class);

    /**
     * Add a candidate request.
     * @return A Response containing a JSON object
     */
    @POST @Path("/{userId}/{userAccountType: (recruiter|employee|search_firm)}")
    @Consumes("multipart/form-data") @Produces("application/json")
    public Response addCandidateRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                        @PathParam("userId") long userId,
                                        @PathParam("userAccountType") String userAccountTypeStrn,
                                        MultipartFormDataInput input) {
        LOGGER.trace("Endpoint: addCandidateRequest");
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        }

		    Map<String, List<InputPart>> requestFormDataKeyValueMap = input.getFormDataMap();
        List<Long> insertedFileIds = new ArrayList<>();
        if (requestFormDataKeyValueMap.containsKey("file")) {
            List<InputPart> fileInputParts = requestFormDataKeyValueMap.get("file");
            for (InputPart fileInputPart : fileInputParts) {
                String uploadFileName = null;
                byte[] uploadFileBytes = null;
                try {
                    MultivaluedMap<String, String> headersMap = fileInputPart.getHeaders();
                    uploadFileName = FilesEndpoint.getFileNameFromMultivaluedMap(headersMap);
                    InputStream uploadFileInputStream = fileInputPart.getBody(InputStream.class, null);
                    uploadFileBytes = IOUtils.toByteArray(uploadFileInputStream);
                } catch (IOException e) {
                    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                            EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                                    new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.HTTP_REQUEST_DATA_PROCESSING,
                                            "Failed to get form data in addCandidateRequest(): {}", e.toString())));
                }

                if (uploadFileName == null || uploadFileBytes == null) {
                    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                            EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                                    new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.HTTP_REQUEST_DATA_PROCESSING,
                                            "Failed to get form data in addCandidateRequest(): The file name or file bytes is null")));
                }

                try (Connection conn = SQLManager.getConnection(false)) {
                    PreparedStatement prepStmt = conn.prepareStatement("INSERT INTO " + DbConstants.SQL.Files.TBL_FILE_PDF +
                            " (name,pdf_file,size_megabytes) VALUES (?,?,?) RETURNING id");
                    prepStmt.setString(1, uploadFileName);
                    prepStmt.setBinaryStream(2, new ByteArrayInputStream(uploadFileBytes), uploadFileBytes.length);
                    prepStmt.setDouble(3, uploadFileBytes.length / (double) 1000000);
                    prepStmt.execute();
                    ResultSet reslSet = prepStmt.getResultSet();
                    if (reslSet.next()) {
                        insertedFileIds.add(reslSet.getLong("id"));
                    }
                    SQLManager.closeAllQuietly(reslSet, prepStmt);
                    conn.commit();
                } catch (SQLException e) {
                    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                            EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                                    new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                            "Failed to insert file in #addCandidateRequest(): {}", e.toString())));
                }
            }
      } else {
          return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                  EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                          new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.HTTP_REQUEST_DATA_PROCESSING,
                                  "Failed to get form data in addCandidateRequest(): No file provided")));
      }

        List<InputPart> dataInputParts = requestFormDataKeyValueMap.get("data");
        InputPart dataInputPart = dataInputParts.get(0);
        String dataJsonObjectStrn;
        try {
            dataJsonObjectStrn = dataInputPart.getBodyAsString();
        } catch (IOException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.HTTP_REQUEST_DATA_PROCESSING,
                                    "Failed to get form data in addCandidateRequest(): {}", e.toString())));
        }

        JSONObject dataJsonObject = new JSONObject(dataJsonObjectStrn);

        if (!dataJsonObject.has("candidate") || !dataJsonObject.has("other")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Add candidate request: Request JSON body does not contain object \"other\".")));
        }
        JSONObject dataCandidateJsonObject = dataJsonObject.getJSONObject("candidate");
        JSONObject dataOtherJsonObject = dataJsonObject.getJSONObject("other");
        if (!dataOtherJsonObject.has("jobId")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Add candidate request: JSON object \"other\" from request body does not contain key \"companyId\" or \"jobId\".")));
        }

        Candidate newCandidate;
        try {
            newCandidate = SerializeUtils.deserialize(dataCandidateJsonObject, Candidate.class);
        } catch (IOException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.INVALID_RESOURCE,
                                    "Failed to deserialize candidate JSON object in addCandidateRequest(): {}", e.toString())));
        }

        List<CandidateValidator.Error> vldtErrorList = CandidateValidator.validate(newCandidate);
        if (vldtErrorList.size() > 0) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    EndpointsUtils.ResourceValidationUtils.createResourceValidationErrorsResponseMessage(ENDPOINT_TYPE.CANDIDATES, vldtErrorList))));
        }

        JSONObject ownerUserEployeeJsonObje;
        JSONObject jobJsonObje;
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try (Connection conn = SQLManager.getConnection(false)) {
            long jobId = dataOtherJsonObject.getLong("jobId");
            jobJsonObje = JobsEndpoint.executeGetJobByIdQuery(conn, jobId);
            if (jobJsonObje == null) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST, "Job with ID \"{}\" not found.", jobId)));
            }

            JSONObject finalFoundCandtJsonObje = null;
            long existingCandidateId = 0;
            JSONArray foundCandtsJsonArray = executeGetCandidatesByCountryCodePhoneNumberQuery(conn, newCandidate.getCountryCode(), newCandidate.getPhoneNumber());
            for (int i = 0; i < foundCandtsJsonArray.length(); i++) {
                JSONObject foundCandtJsonObje = foundCandtsJsonArray.getJSONObject(i);
                String firstNameFrmtd = foundCandtJsonObje.getString("firstName").toLowerCase();
                String lastNameFrmtd = foundCandtJsonObje.getString("lastName").toLowerCase();
                if (firstNameFrmtd.equals(newCandidate.getFirstName().toLowerCase()) && lastNameFrmtd.equals(newCandidate.getLastName().toLowerCase())) {
                    finalFoundCandtJsonObje = foundCandtJsonObje;
                    existingCandidateId = foundCandtJsonObje.getLong("id");
                    break;
                } else {
                    // Note: The database does not require candidate phone numbers to be unique.
                    //return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                    //        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.ALREADY_EXISTS,
                    //                "A candidate with phone number \"" + newCandidate.getPhoneNumber() + "\" already exists.")));
                }
            }
            if (existingCandidateId == 0) {
                foundCandtsJsonArray = executeGetCandidatesByEmailAddressQuery(conn, newCandidate.getEmailAddress());
                for (int i = 0; i < foundCandtsJsonArray.length(); i++) {
                    JSONObject foundCandtJsonObje = foundCandtsJsonArray.getJSONObject(i);
                    String firstNameFrmtd = foundCandtJsonObje.getString("firstName").toLowerCase();
                    String lastNameFrmtd = foundCandtJsonObje.getString("lastName").toLowerCase();
                    if (firstNameFrmtd.equals(newCandidate.getFirstName().toLowerCase()) && lastNameFrmtd.equals(newCandidate.getLastName().toLowerCase())) {
                    finalFoundCandtJsonObje = foundCandtJsonObje;
                        existingCandidateId = foundCandtJsonObje.getLong("id");
                        break;
                    } else {
                        // Note: The database does not require candidate email addresses to be unique.
                        //return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                        //        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.ALREADY_EXISTS,
                        //                "A candidate with email address \"" + newCandidate.getEmailAddress() + "\" already exists.")));
                    }
                }
            }

            Integer[] submittedToJobCompanyIdsIntegerArray;
            Long[] submittedToJobIdsLongArray;
            if (existingCandidateId != 0) {
                JSONArray submittedToJobCompanyIdsJsonArray = finalFoundCandtJsonObje.getJSONArray("submittedToJobCompanyIds");
                int[] submittedToJobCompanyIds = JsonUtils.ConvertUtils.convertJsonArrayToIntArray(submittedToJobCompanyIdsJsonArray);
                submittedToJobCompanyIds = ArrayUtils.AddUtils.appendItemToIntegerArray(submittedToJobCompanyIds, jobJsonObje.getInt("companyId"), false);
                submittedToJobCompanyIdsIntegerArray = ArrayUtils.ConvertUtils.convertIntPrimitiveArrayToIntegerObjectArray(submittedToJobCompanyIds);

                JSONArray submittedToJobIdsJsonArray = finalFoundCandtJsonObje.getJSONArray("submittedToJobIds");
                long[] submittedToJobIds = JsonUtils.ConvertUtils.convertJsonArrayToLongArray(submittedToJobIdsJsonArray);
                submittedToJobIds = ArrayUtils.AddUtils.appendItemToLongArray(submittedToJobIds, jobId, false);
                submittedToJobIdsLongArray = ArrayUtils.ConvertUtils.convertLongPrimitiveArrayToLongObjectArray(submittedToJobIds);
            } else {
                submittedToJobCompanyIdsIntegerArray = ArrayUtils.ConvertUtils.convertIntPrimitiveArrayToIntegerObjectArray(
                        new int[] { jobJsonObje.getInt("companyId") }
                );
                submittedToJobIdsLongArray = ArrayUtils.ConvertUtils.convertLongPrimitiveArrayToLongObjectArray(
                        new long[] { jobId }
                );
            }

            long fileId = 0;
            if (existingCandidateId != 0) {
                StringBuilder columnsStrnBldr = new StringBuilder();
                columnsStrnBldr.append("first_name = ?, last_name = ?");
                if (newCandidate.getCountryCode() != 0 && newCandidate.getPhoneNumber() != null && !newCandidate.getPhoneNumber().isEmpty()) {
                    columnsStrnBldr.append(", country_code = ?, phone_number = ?");
                }
                columnsStrnBldr.append(", email_address = ?");
                if (!insertedFileIds.isEmpty()) {
                    columnsStrnBldr.append(", file_ids = ?");
                }
                columnsStrnBldr.append(", submitted_to_job_company_ids = ?, submitted_to_job_ids = ?, submitted_by_user_recruiter_id = ?");
                String columnsStrn = columnsStrnBldr.toString();
                prepStmt = conn.prepareStatement("UPDATE " + DbConstants.SQL.Candidates.TBL_CANDIDATE + " SET " +
                        columnsStrn + " WHERE id = ?");
                int index = 1;
                prepStmt.setString(index++, newCandidate.getFirstName());
                prepStmt.setString(index++, newCandidate.getLastName());
                if (newCandidate.getCountryCode() != 0 && newCandidate.getPhoneNumber() != null && !newCandidate.getPhoneNumber().isEmpty()) {
                    prepStmt.setInt(index++, newCandidate.getCountryCode());
                    prepStmt.setString(index++, newCandidate.getPhoneNumber());
                }
                prepStmt.setString(index++, newCandidate.getEmailAddress());
                if (!insertedFileIds.isEmpty()) {
                    Long[] fileIdsArray = insertedFileIds.toArray(new Long[0]);
                    prepStmt.setArray(index++, conn.createArrayOf("BIGINT", fileIdsArray));
                }
                prepStmt.setArray(index++, conn.createArrayOf("INT", submittedToJobCompanyIdsIntegerArray));
                prepStmt.setArray(index++, conn.createArrayOf("BIGINT", submittedToJobIdsLongArray));
                prepStmt.setLong(index++, userId);
                prepStmt.setLong(index++, existingCandidateId);
                prepStmt.executeUpdate();
            } else {
                StringBuilder columnsStrnBldr = new StringBuilder();
                columnsStrnBldr.append("first_name,last_name");
                if (newCandidate.getCountryCode() != 0 && newCandidate.getPhoneNumber() != null && !newCandidate.getPhoneNumber().isEmpty()) {
                    columnsStrnBldr.append(",country_code,phone_number");
                }
                columnsStrnBldr.append(",email_address");
                if (!insertedFileIds.isEmpty()) {
                    columnsStrnBldr.append(",file_ids");
                }
                columnsStrnBldr.append(",submitted_to_job_company_ids,submitted_to_job_ids,submitted_by_user_");
                columnsStrnBldr.append(userAccountType.toString().toLowerCase());
                columnsStrnBldr.append("_id");
                String columnsStrn = columnsStrnBldr.toString();
                String qstnMarks = StringUtils.PatternUtils.repeatString("?,", StringUtils.CountUtils.countCharOccurrences(columnsStrn, ',') + 1);
                prepStmt = conn.prepareStatement("INSERT INTO " + DbConstants.SQL.Candidates.TBL_CANDIDATE +
                        " (" + columnsStrn + ") VALUES (" + qstnMarks.substring(0, qstnMarks.length() - 1) + ")");
                int index = 1;
                prepStmt.setString(index++, newCandidate.getFirstName().trim());
                prepStmt.setString(index++, newCandidate.getLastName().trim());
                if (newCandidate.getCountryCode() != 0 && newCandidate.getPhoneNumber() != null && !newCandidate.getPhoneNumber().isEmpty()) {
                    prepStmt.setInt(index++, newCandidate.getCountryCode());
                    prepStmt.setString(index++, newCandidate.getPhoneNumber().trim());
                }
                prepStmt.setString(index++, newCandidate.getEmailAddress().trim());
                if (!insertedFileIds.isEmpty()) {
                    Long[] fileIdsArray = insertedFileIds.toArray(new Long[0]);
                    prepStmt.setArray(index++, conn.createArrayOf("BIGINT", fileIdsArray));
                }
                prepStmt.setArray(index++, conn.createArrayOf("INT", submittedToJobCompanyIdsIntegerArray));
                prepStmt.setArray(index++, conn.createArrayOf("BIGINT", submittedToJobIdsLongArray));
                prepStmt.setLong(index++, userId);
                prepStmt.executeUpdate();
            }

            // We need to delete the file after updating the candidate because the candidate tables references the file
            // table.
            // if (uploadFileName != null && uploadFileBytes != null) {
            //     if (existingCandidateId != 0 && !finalFoundCandtJsonObje.isNull("resumeFilePdfId")) {
            //         if (!finalFoundCandtJsonObje.isNull("resumeFilePdfId")) {
            //             prepStmt = conn.prepareStatement("DELETE FROM " + DbConstants.SQL.Files.TBL_FILE_PDF +
            //                     " WHERE id = ?");
            //             prepStmt.setLong(1, finalFoundCandtJsonObje.getLong("resumeFilePdfId"));
            //             prepStmt.executeUpdate();
            //         }
            //     }
            // }

            JSONObject creatorUserEmployeeJsonObje = jobJsonObje.getJSONObject("creatorUser");
            ownerUserEployeeJsonObje = UsersEndpoint.executeGetUserByIdQuery(conn, creatorUserEmployeeJsonObje.getLong("id"), User.AccountType.EMPLOYEE, new String[] { "email_address" });
            if (ownerUserEployeeJsonObje == null) {
              ownerUserEployeeJsonObje = UsersEndpoint.executeGetUserByIdQuery(conn, creatorUserEmployeeJsonObje.getLong("id"), User.AccountType.SEARCH_FIRM, new String[] { "email_address" });
            }

            if (ownerUserEployeeJsonObje == null) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        new CommonResponseBody(new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                "Employee user with ID \"{}\" not found in CandidatesEndpoint#addCandidateRequest().", userId)));
            }

            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute insert query in #addCandidateRequest(): {}", e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }

        String toEmailAddress = ownerUserEployeeJsonObje.getString("emailAddress");
        if (toEmailAddress != null && !toEmailAddress.equals("")) {
            RestApplication.EXECUTOR_SERVICE.submit(new Runnable() {
                public void run() {
                    String candFullName = newCandidate.getFirstName() + " " + newCandidate.getLastName();
                    String subj = "Candidate Added";
                    String htmlFilePath = BackendConstants.PROJECT_REMOTE_SERVER_DATA_APP_PUBLIC_HTML_DIRECTORY + "/notifications-email-template.html";
                    try {
                        EmailUtils.sendEmail(toEmailAddress, subj, new File(htmlFilePath), "Candidate Added",
                                "Candidate " + candFullName + " added to job " + jobJsonObje.getString("title") + ".");
                    } catch (IOException e) {
                        LOGGER.error("Failed to open file \"" + htmlFilePath + "\" in #addCandidateRequest(): {}", e.toString());
                    } catch (MessagingException e) {
                        LOGGER.error("Failed to send email in #addCandidateRequest(): {}", e.toString());
                    }
                }
            });
        }

        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("status", "OK");
        rootJsonObje.put("message", "Candidate added.");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    /**
     * Update a candidate request.
     * @return A Response containing a JSON object
     */
    @PUT @Path("/{candidateId}/{userId}/{userAccountType: (recruiter|employee|search_firm)}")
    @Consumes("multipart/form-data") @Produces("application/json")
    public Response updateCandidateRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                           @PathParam("candidateId") long candidateId,
                                           @PathParam("userId") long userId,
                                           @PathParam("userAccountType") String userAccountTypeStrn,
                                           MultipartFormDataInput input) {
        LOGGER.trace("Endpoint: updateCandidateRequest");
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        }

        Map<String, List<InputPart>> requestFormDataKeyValueMap = input.getFormDataMap();
        List<Long> insertedFileIds = new ArrayList<>();
        if (requestFormDataKeyValueMap.containsKey("file")) {
            List<InputPart> fileInputParts = requestFormDataKeyValueMap.get("file");
            for (InputPart fileInputPart : fileInputParts) {
                String uploadFileName = null;
                byte[] uploadFileBytes = null;
                try {
                    MultivaluedMap<String, String> headersMap = fileInputPart.getHeaders();
                    uploadFileName = FilesEndpoint.getFileNameFromMultivaluedMap(headersMap);
                    InputStream uploadFileInputStream = fileInputPart.getBody(InputStream.class, null);
                    uploadFileBytes = IOUtils.toByteArray(uploadFileInputStream);
                } catch (IOException e) {
                    return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                            EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                                    new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.HTTP_REQUEST_DATA_PROCESSING,
                                            "Failed to get form data in updateCandidateRequest(): {}", e.toString())));
                }

                if (uploadFileName != null && uploadFileBytes != null) {
                    try (Connection conn = SQLManager.getConnection(false)) {
                        PreparedStatement prepStmt = conn.prepareStatement("INSERT INTO " + DbConstants.SQL.Files.TBL_FILE_PDF +
                                " (name,pdf_file,size_megabytes) VALUES (?,?,?) RETURNING id");
                        prepStmt.setString(1, uploadFileName);
                        prepStmt.setBinaryStream(2, new ByteArrayInputStream(uploadFileBytes), uploadFileBytes.length);
                        prepStmt.setDouble(3, uploadFileBytes.length / (double) 1000000);
                        prepStmt.execute();
                        ResultSet reslSet = prepStmt.getResultSet();
                        if (reslSet.next()) {
                            insertedFileIds.add(reslSet.getLong("id"));
                        }
                        SQLManager.closeAllQuietly(reslSet, prepStmt);
                        conn.commit();
                    } catch (SQLException e) {
                        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                                EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                                        new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                                "Failed to insert file in #updateCandidateRequest(): {}", e.toString())));
                    }
                }
            }
        }

        List<InputPart> dataInputParts = requestFormDataKeyValueMap.get("data");
        InputPart dataInputPart = dataInputParts.get(0);
        String dataJsonObjectStrn;
        try {
            dataJsonObjectStrn = dataInputPart.getBodyAsString();
        } catch (IOException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.HTTP_REQUEST_DATA_PROCESSING,
                                    "Failed to get form data in updateCandidateRequest(): {}", e.toString())));
        }
        JSONObject dataJsonObject = new JSONObject(dataJsonObjectStrn);
        if (!dataJsonObject.has("candidate") || !dataJsonObject.has("other")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Add candidate request: Request JSON body does not contain object \"other\".")));
        }
        JSONObject dataCandidateJsonObject = dataJsonObject.getJSONObject("candidate");
        JSONObject dataOtherJsonObject = dataJsonObject.getJSONObject("other");
        if (!dataOtherJsonObject.has("jobId")) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                    "Add candidate request: JSON object \"other\" from request body does not contain key \"companyId\" or \"jobId\".")));
        }

        Candidate newCandidate;
        try {
            newCandidate = SerializeUtils.deserialize(dataCandidateJsonObject, Candidate.class);
        } catch (IOException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(ServerFatalEndpointsRequestError.TYPE.INVALID_RESOURCE,
                                    "Failed to deserialize candidate JSON object in updateCandidateRequest(): {}", e.toString())));
        }

        boolean isOnlyUpdatingCandStatusAndComment = newCandidate.getFirstName() == null && newCandidate.getLastName() == null &&
                newCandidate.getPhoneNumber() == null && newCandidate.getEmailAddress() == null &&
                newCandidate.getStatus() != null && newCandidate.getUserEmployeeComment() != null;
        if (!isOnlyUpdatingCandStatusAndComment) {
            List<CandidateValidator.Error> vldtErrorList = CandidateValidator.validate(newCandidate);
            if (vldtErrorList.size() > 0) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(INVALID_PARAMETER,
                                        EndpointsUtils.ResourceValidationUtils.createResourceValidationErrorsResponseMessage(ENDPOINT_TYPE.CANDIDATES, vldtErrorList))));
            }
        }
        long jobId = dataOtherJsonObject.getLong("jobId");

        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        JSONObject foundCandtJsonObje = null;
        boolean wasCandtStatusUpdated;
        boolean wasCandtUserCommentUpdated;
        try (Connection conn = SQLManager.getConnection(false)) {
            JSONObject jobJsonObje = JobsEndpoint.executeGetJobByIdQuery(conn, jobId, true);
            if (jobJsonObje == null) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST, "Job with ID \"{}\" not found.", jobId)));
            }

            foundCandtJsonObje = executeGetCandidateByIdQuery(conn, candidateId);
            if (foundCandtJsonObje == null) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST, "Candidate with ID \"{}\" not found.", jobId)));
            }

            String foundCandtStatusEnumFrmtd = StringUtils.FormatUtils.formatCamelCaseStringToUnderscoreString(foundCandtJsonObje.getString("status"));
            Candidate.Status foundCandtStatus = Candidate.Status.valueOf(foundCandtStatusEnumFrmtd.toUpperCase());
            wasCandtStatusUpdated = isOnlyUpdatingCandStatusAndComment && newCandidate.getStatus() != null && foundCandtStatus != newCandidate.getStatus();
            wasCandtUserCommentUpdated = isOnlyUpdatingCandStatusAndComment && newCandidate.getUserEmployeeComment() != null && ( foundCandtJsonObje.isNull("userEmployeeComment") ||
                    !foundCandtJsonObje.getString("userEmployeeComment").equals(newCandidate.getUserEmployeeComment() ));

            StringBuilder columnsStrnBldr = new StringBuilder();
            if (isOnlyUpdatingCandStatusAndComment) {
                columnsStrnBldr.append("status = ?, user_employee_comment = ?");
            } else {
                columnsStrnBldr.append("first_name = ?, last_name = ?");
                if (newCandidate.getCountryCode() != 0 && newCandidate.getPhoneNumber() != null && !newCandidate.getPhoneNumber().isEmpty()) {
                    columnsStrnBldr.append(", country_code = ?, phone_number = ?");
                }
                columnsStrnBldr.append(", email_address = ?");
                if (!insertedFileIds.isEmpty()) {
                    columnsStrnBldr.append(", file_ids = ?");
                }
            }
            String columnsStrn = columnsStrnBldr.toString();
            prepStmt = conn.prepareStatement("UPDATE " + DbConstants.SQL.Candidates.TBL_CANDIDATE + " SET " + columnsStrn + " WHERE id = ?");
            int index = 1;
            if (isOnlyUpdatingCandStatusAndComment) {
                prepStmt.setObject(index++, newCandidate.getStatus().toString().toLowerCase(), Types.OTHER);
                prepStmt.setString(index++, newCandidate.getUserEmployeeComment());
            } else {
                prepStmt.setString(index++, newCandidate.getFirstName());
                prepStmt.setString(index++, newCandidate.getLastName());
                if (newCandidate.getCountryCode() != 0 && newCandidate.getPhoneNumber() != null && !newCandidate.getPhoneNumber().isEmpty()) {
                    prepStmt.setInt(index++, newCandidate.getCountryCode());
                    prepStmt.setString(index++, newCandidate.getPhoneNumber());
                }
                prepStmt.setString(index++, newCandidate.getEmailAddress());
                if (!insertedFileIds.isEmpty()) {
                    Long[] fileIdsArray = insertedFileIds.toArray(new Long[0]);
                    prepStmt.setArray(index++, conn.createArrayOf("BIGINT", fileIdsArray));
                }
            }
            prepStmt.setLong(index++, foundCandtJsonObje.getLong("id"));
            prepStmt.executeUpdate();

            // todo - notifications.
            if (wasCandtStatusUpdated) {
//            prepStmt = conn.prepareStatement("SELECT id " + DbConstants.SQL.Candidates.TBL_CANDIDATE +
//                    " SET status = ?, user_employee_comment = ? WHERE id = ?");
//            int index = 1;
//            prepStmt.setObject(index++, newCandidate.getStatus().toString().toLowerCase(), java.sql.Types.OTHER);
//            prepStmt.setString(index++, newCandidate.getUserEmployeeComment());
//            prepStmt.setLong(index++, newCandidate.getId());
//            prepStmt.executeUpdate();
//            JSONObject recvrUserLogJsonObje = UsersEndpoint.executeGetUserLogQuery(conn, receiverUserId, receiverUserAccountType);
//            String senderUserFullName = senderUserJsonObje.getString("firstName") + " " + senderUserJsonObje.getString("lastName");
//            if (!recvrUserLogJsonObje.isNull("expoPushNotificationsToken")) {
//                String expoPushNotificationsToken = recvrUserLogJsonObje.getString("expoPushNotificationsToken");
//                ExpoEndpointsRequestMaker.makeSendPushNotificationRequest(expoPushNotificationsToken, "New message from " + senderUserFullName,
//                        message.getMessageText(), null);
//            }
            }

            // We need to delete the file after updating the candidate so the file does not remain, unless, another
            // candidate references it.
            if (!insertedFileIds.isEmpty()) {
                if (foundCandtJsonObje.has("fileIds")) {
                    JSONArray oldFileIds = foundCandtJsonObje.getJSONArray("fileIds");
                    for (int i = 0; i < oldFileIds.length(); i++) {
                        PreparedStatement prepStmt2 = conn.prepareStatement("SELECT * FROM " + DbConstants.SQL.Candidates.TBL_CANDIDATE + " WHERE ? = ANY(file_ids) LIMIT 1");
                        prepStmt2.setLong(1, oldFileIds.getLong(i));
                        ResultSet reslSet2 = prepStmt2.executeQuery();
                        if (!reslSet2.next()) {
                            prepStmt = conn.prepareStatement("DELETE FROM " + DbConstants.SQL.Files.TBL_FILE_PDF + " WHERE id = ?");
                            prepStmt.setLong(1, oldFileIds.getLong(i));
                            prepStmt.executeUpdate();
                        }
                        SQLManager.closeAllQuietly(reslSet2, prepStmt2);
                    }
                }
            }

            conn.commit();
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in updateCandidateRequest(): {}", e.toString())));
        } finally {
            SQLManager.closeQuietly(prepStmt);
        }

        if (wasCandtStatusUpdated || wasCandtUserCommentUpdated) {
            /*
            Example foundCandtJsonObje:
                {"lastName":"Crowell","submittedToJobCompanyIds":[3612047],"userEmployeeComment":"Sample comment for Jacob Crowell",
                "createdAt":"2023-10-19T18:54:15Z","submittedToJobIds":[8474612581],"firstName":"Jacob",
                "deletedAt":"2024-07-10T05:55:51.049+00:00","emailAddress":"jacobcrowell@domain.com","phoneNumber":"8925170647",
                "countryCode":1,"resumeFilePdfId":91631904,"submittedByUserRecruiterId":4,"id":28910,"status":"declinedOffer"}
             */
            JSONObject recruiterUserJsonObje = null;
            JSONObject employeeUserJsonObje = null;
            String toEmailAddress = null;
            try (Connection conn = SQLManager.getConnection(false)) {
                if (userAccountType == User.AccountType.RECRUITER) {
                    JSONObject jobJsonObje = JobsEndpoint.executeGetJobByIdQuery(conn, jobId);
                    if (jobJsonObje == null) {
                        conn.commit();
                        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                                EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                                        new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST, "Job with ID \"{}\" not found.", jobId)));
                    }
                    JSONObject creatorUserEmployeeJsonObje = jobJsonObje.getJSONObject("creatorUser");
                    employeeUserJsonObje = UsersEndpoint.executeGetUserByIdQuery(conn, creatorUserEmployeeJsonObje.getLong("id"), User.AccountType.EMPLOYEE, new String[] { "email_address" });
                    if (employeeUserJsonObje == null) {
                      employeeUserJsonObje = UsersEndpoint.executeGetUserByIdQuery(conn, creatorUserEmployeeJsonObje.getLong("id"), User.AccountType.SEARCH_FIRM, new String[] { "email_address" });
                    }
                    if (employeeUserJsonObje == null) {
                        conn.commit();
                        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                                new CommonResponseBody(new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                        "Employee user with ID \"{}\" not found in CandidatesEndpoint#updateCandidateRequest().", userId)));
                    }
                    toEmailAddress = employeeUserJsonObje.getString("emailAddress");
                } else if (userAccountType == User.AccountType.EMPLOYEE || userAccountType == User.AccountType.SEARCH_FIRM) {
                    recruiterUserJsonObje = UsersEndpoint.executeGetUserByIdQuery(conn, foundCandtJsonObje.getLong("submittedByUserRecruiterId"), User.AccountType.RECRUITER, new String[] { "email_address" });
                    if (recruiterUserJsonObje == null) {
                        conn.commit();
                        return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                                new CommonResponseBody(new ClientFatalEndpointsRequestError(RESOURCE_DOES_NOT_EXIST,
                                        "Recruiter user with ID \"{}\" not found in CandidatesEndpoint#updateCandidateRequest().", userId)));
                    }
                    toEmailAddress = recruiterUserJsonObje.getString("emailAddress");
                }

                conn.commit();
            } catch (SQLException e) {
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                        EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                                new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                        "Failed to execute get user query in updateCandidateRequest(): {}", e.toString())));
            } finally {
                SQLManager.closeQuietly(prepStmt);
            }

            if (toEmailAddress != null && !toEmailAddress.equals("")) {
                String finalToEmailAddress = toEmailAddress;
                JSONObject finalFoundCandtJsonObje = foundCandtJsonObje;
                RestApplication.EXECUTOR_SERVICE.submit(new Runnable() {
                    public void run() {
                        String candFullName = finalFoundCandtJsonObje.getString("firstName") + " " + finalFoundCandtJsonObje.getString("lastName");
                        String subj = "Candidate Updated";
                        String htmlFilePath = BackendConstants.PROJECT_REMOTE_SERVER_DATA_APP_PUBLIC_HTML_DIRECTORY + "/notifications-email-template.html";
                        String mesg = null;
                        if (wasCandtStatusUpdated) {
                            //String foundCandtStatusFrmtd = foundCandtJsonObje.getString("status").replaceAll("([A-Z])", " $1");
                            //foundCandtStatusFrmtd = foundCandtStatusFrmtd.substring(0, 1).toUpperCase() + foundCandtStatusFrmtd.substring(1);
                            String newCandtStatusFrmtd = newCandidate.getStatus().toString().replaceAll("_", " ").toLowerCase();
                            newCandtStatusFrmtd = StringUtils.FormatUtils.capitalizeWords(newCandtStatusFrmtd, false);
                            if (wasCandtUserCommentUpdated) {
                                mesg = "Status and comment updated for candidate " + candFullName + ".<br><br>New status:<br>" + newCandtStatusFrmtd +
                                        "<br><br>New comment:<br>" + newCandidate.getUserEmployeeComment();
                            } else {
                                mesg = "Status updated for candidate " + candFullName + ".<br><br>New status:<br>" + newCandtStatusFrmtd;
                            }
                        } else {
                            mesg = "Comment updated for candidate " + candFullName + ".<br><br>New comment:<br>" + newCandidate.getUserEmployeeComment();
                        }
                        try {
                            EmailUtils.sendEmail(finalToEmailAddress, subj, new File(htmlFilePath), "Candidate Updated", mesg);
                        } catch (IOException e) {
                            LOGGER.error("Failed to open file \"" + htmlFilePath + "\" in #updateCandidateRequest(): {}", e.toString());
                        } catch (MessagingException e) {
                            LOGGER.error("Failed to send email in #updateCandidateRequest(): {}", e.toString());
                        }
                    }
                });
            }
        }

        JSONObject rootJsonObje = new JSONObject();
        rootJsonObje.put("status", "OK");
        rootJsonObje.put("message", "Candidate updated.");
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(rootJsonObje);
    }

    /**
     * Get candidates request.
     */
    @GET
    @Path("/{userId}/{userAccountType: (recruiter|employee|search_firm)}")
    @Produces("application/json")
    public Response getCandidatesRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
                                         @PathParam("userId") long userId,
                                         @PathParam("userAccountType") String userAccountTypeStrn) {
        LOGGER.trace("Endpoint: getCandidatesRequest");
        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
        }

        Connection conn;
        try {
            conn = SQLManager.getConnection(false);
        } catch (SQLException e) {
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to get SQL connection in getCandidatesRequest(): {}", e.toString())));
        }

        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        JSONObject respJsonObje = new JSONObject();
        try {
            prepStmt = conn.prepareStatement("SELECT id FROM " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE + " WHERE id = ?");
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();
            if (!reslSet.next()) {
                conn.commit();
                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
                        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.NOT_FOUND,
                                "User with ID {} does not exist.", userId)));
            }

            respJsonObje.put("candidates", executeGetCandidatesByJobIdQuery(conn, userId));
        } catch (SQLException e) {
            SQLManager.closeQuietly(conn);
            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
                                    "Failed to execute query in getCandidatesRequest(): {}", e.toString())));
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        respJsonObje.put("userId", userId);
        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respJsonObje);
    }

    /**
     * Execute the get candidates query.
     */
    protected static JSONArray executeGetCandidatesByJobIdQuery(Connection connection, long jobId) throws SQLException {
        JSONArray candtsJsonArray = new JSONArray();
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        try {
            prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM ( SELECT * FROM " + DbConstants.SQL.Candidates.TBL_CANDIDATE +
                    " WHERE ? = ANY(submitted_to_job_ids) ORDER BY created_at DESC ) sq;");
            prepStmt.setLong(1, jobId);
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                JSONObject rowToJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                rowToJsonObje = finalizeCandidateJsonObject(rowToJsonObje);
                candtsJsonArray.put(rowToJsonObje);
            }

            List<Long> submittedByUserRecruiterIds = JsonUtils.ExtractUtils.extractNodeValuesFromJsonObjects(candtsJsonArray, "submittedByUserRecruiterId");
            Map<Long, JSONObject> userIdUserJsonObjeMap = new HashMap<>();
            if (submittedByUserRecruiterIds.size() > 0) {
                prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM ( SELECT id,first_name,last_name FROM " +
                        DbConstants.SQL.Users.TBL_USER_RECRUITER + " WHERE id = ANY(?)) sq;");
                Object[] queryUserIds = submittedByUserRecruiterIds.toArray(new Object[0]);
                Array queryUserIdsSqlArray = connection.createArrayOf("BIGINT", queryUserIds);
                prepStmt.setArray(1, queryUserIdsSqlArray);
                reslSet = prepStmt.executeQuery();
                while (reslSet.next()) {
                    JSONObject rowToJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                    rowToJsonObje = UsersEndpoint.finalizeUserJsonObject(rowToJsonObje);
                    userIdUserJsonObjeMap.put(rowToJsonObje.getLong("id"), rowToJsonObje);
                }
            }

            Set<Long> allFileIds = new HashSet<>();
            for (int i = 0; i < candtsJsonArray.length(); i++) {
                JSONObject candtJsonObje = candtsJsonArray.getJSONObject(i);
                if (candtJsonObje.has("fileIds")) {
                    JSONArray fileIdsArray = candtJsonObje.getJSONArray("fileIds");
                    for (int j = 0; j < fileIdsArray.length(); j++) {
                        allFileIds.add(fileIdsArray.getLong(j));
                    }
                }
            }

            Map<Long, JSONObject> fileIdToFileJsonMap = new HashMap<>();
            if (!allFileIds.isEmpty()) {
                String filesQuery = "SELECT row_to_json(sq) FROM ( SELECT id, name FROM " +
                        DbConstants.SQL.Files.TBL_FILE_PDF + " WHERE id = ANY(?)) sq;";
                prepStmt = connection.prepareStatement(filesQuery);
                Object[] queryFileIds = allFileIds.toArray(new Object[0]);
                Array queryFileIdsSqlArray = connection.createArrayOf("BIGINT", queryFileIds);
                prepStmt.setArray(1, queryFileIdsSqlArray);
                reslSet = prepStmt.executeQuery();
                while (reslSet.next()) {
                    JSONObject fileJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                    fileIdToFileJsonMap.put(fileJsonObje.getLong("id"), fileJsonObje);
                }
            }

            for (int i = 0; i < candtsJsonArray.length(); i++) {
                JSONObject candtJsonObje = candtsJsonArray.getJSONObject(i);
                if (candtJsonObje.has("submittedByUserRecruiterId")) {
                    long submtdByUserRecrId = candtJsonObje.getLong("submittedByUserRecruiterId");
                    candtJsonObje.remove("submittedByUserRecruiterId");
                    if (userIdUserJsonObjeMap.containsKey(submtdByUserRecrId)) {
                        candtJsonObje.put("submittedByUserRecruiter", userIdUserJsonObjeMap.get(submtdByUserRecrId));
                    } else {
                        candtJsonObje.put("submittedByUserRecruiter", JSONObject.NULL);
                    }
                }

                if (candtJsonObje.has("fileIds")) {
                    JSONArray fileIdsArray = candtJsonObje.getJSONArray("fileIds");
                    JSONArray filesInfoArray = new JSONArray();
                    for (int j = 0; j < fileIdsArray.length(); j++) {
                        long fileId = fileIdsArray.getLong(j);
                        JSONObject fileInfo = fileIdToFileJsonMap.get(fileId);
                        if (fileInfo != null) {
                            filesInfoArray.put(fileInfo);
                        } else {
                            JSONObject fileObj = new JSONObject();
                            fileObj.put("id", fileId);
                            fileObj.put("name", JSONObject.NULL);
                            filesInfoArray.put(fileObj);
                        }
                    }
                    candtJsonObje.remove("fileIds");
                    candtJsonObje.put("files", filesInfoArray);
                }
            }
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        return candtsJsonArray;
    }

    /**
     * Execute the get candidate query.
     * @return A candidate JSON object or null if no candidate was found
     */
    protected static JSONObject executeGetCandidateByIdQuery(Connection connection, long candidateId) throws SQLException {
        ResultSet reslSet = null;
        try (PreparedStatement prepStmt = connection.prepareStatement(
                "SELECT row_to_json(sq) FROM ( SELECT * FROM " + DbConstants.SQL.Candidates.TBL_CANDIDATE + " WHERE id = ? ) sq;")) {
            prepStmt.setLong(1, candidateId);
            reslSet = prepStmt.executeQuery();
            if (reslSet.next()) {
                JSONObject rowToJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                return finalizeCandidateJsonObject(rowToJsonObje);
            }
            SQLManager.closeQuietly(prepStmt);
        } finally {
            SQLManager.closeQuietly(reslSet);
        }
        return null;
    }

    /**
     * Execute the get candidates by country code and phone number query.
      @return A candidate JSON array containing all found candidates
     */
    protected static JSONArray executeGetCandidatesByCountryCodePhoneNumberQuery(Connection connection, int countryCode, String phoneNumber) throws SQLException {
        JSONArray candidatesJsonArray = new JSONArray();
        ResultSet reslSet = null;
        try (PreparedStatement prepStmt = connection.prepareStatement(
                "SELECT row_to_json(sq) FROM ( SELECT * FROM " + DbConstants.SQL.Candidates.TBL_CANDIDATE + " WHERE country_code = ? AND phone_number = ? ) sq;")) {
            prepStmt.setInt(1, countryCode);
            prepStmt.setString(2, phoneNumber);
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                JSONObject rowToJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                candidatesJsonArray.put(finalizeCandidateJsonObject(rowToJsonObje));
            }
            SQLManager.closeQuietly(prepStmt);
        } finally {
            SQLManager.closeQuietly(reslSet);
        }
        return candidatesJsonArray;
    }

    /**
     * Execute the get candidates by email address query.
      @return A candidate JSON array containing all found candidates
     */
    protected static JSONArray executeGetCandidatesByEmailAddressQuery(Connection connection, String emailAddress) throws SQLException {
        JSONArray candidatesJsonArray = new JSONArray();
        ResultSet reslSet = null;
        try (PreparedStatement prepStmt = connection.prepareStatement(
                "SELECT row_to_json(sq) FROM ( SELECT * FROM " + DbConstants.SQL.Candidates.TBL_CANDIDATE + " WHERE email_address = ? ) sq;")) {
            prepStmt.setString(1, emailAddress);
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                JSONObject rowToJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                candidatesJsonArray.put(finalizeCandidateJsonObject(rowToJsonObje));
            }
            SQLManager.closeQuietly(prepStmt);
        } finally {
            SQLManager.closeQuietly(reslSet);
        }
        return candidatesJsonArray;
    }

    private static JSONObject finalizeCandidateJsonObject(JSONObject jsonObje) {
        String createdAtStrn = jsonObje.getString("created_at");
        jsonObje.put("created_at", createdAtStrn.replace("+00:00", "Z"));
        jsonObje.remove("submitted_by_user_employee_id");
        jsonObje.remove("birth_date");
        //candidateQueryJsonObject.remove("resumeFilePdfId");
        //candidateQueryJsonObject.put("resumeFilePdfAccessCode", "code");
        jsonObje.put("status", StringUtils.FormatUtils.formatStringToCamelCase(jsonObje.getString("status")));
        jsonObje = JsonUtils.FormatUtils.formatKeysToCamelCase(jsonObje);
        return jsonObje;
    }

}
