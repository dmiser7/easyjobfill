package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.model.User;
import com.easyjobfill.backend.util.AppStringUtils;
import com.easyjobfill.backend.util.DevLogger;
import com.easyjobfill.backend.util.JsonUtils;
import com.easyjobfill.backend.util.Logger;
import org.json.JSONArray;
import org.json.JSONObject;

import javax.ws.rs.Path;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.HashSet;

/**
 * The companies endpoint
 */
@Path("/companies")
public class CompaniesEndpoint {
    private static final Logger LOGGER = new Logger(CompaniesEndpoint.class);

    /**
     * Get companies request.
     */
//    @GET
//    @Path("/{userId}/{userAccountType: (recruiter|employee|search_firm)}")
//    @Produces("application/json")
//    public Response getCompaniesRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh,
//                                         @PathParam("userId") long userId,
//                                         @PathParam("userAccountType") String userAccountTypeStrn) {
//        LOGGER.trace("Endpoint: getCompaniesRequest");
//        User.AccountType userAccountType = User.AccountType.valueOf(userAccountTypeStrn.toUpperCase());
//        if (!EndpointRequestAuthenticationUtils.isUserTokenValid(hh, userId, userAccountType)) {
//            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
//                    EndpointsResponseProcessor.processClientFatalEndpointsRequestErrorAndGetCommonResponseBody(reqs, hh,
//                            new ClientFatalEndpointsRequestError(UNAUTHORIZED, "User token invalid.")));
//        }
//
//        Connection conn;
//        try {
//            conn = SQLManager.getConnection(false);
//        } catch (SQLException e) {
//            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
//                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
//                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
//                                    "Failed to get SQL connection in getCompaniesRequest(): {}", e.toString())));
//        }
//
//        PreparedStatement prepStmt = null;
//        ResultSet reslSet = null;
//        JSONObject respJsonObje = new JSONObject();
//        try {
//            prepStmt = conn.prepareStatement("SELECT id FROM " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE + " WHERE id = ?");
//            prepStmt.setLong(1, userId);
//            reslSet = prepStmt.executeQuery();
//            if (!reslSet.next()) {
//                conn.commit();
//                return EndpointsResponseProcessor.createResponseFromCommonResponseBody(new CommonResponseBody(
//                        new ClientGeneralEndpointsRequestError(ClientGeneralEndpointsRequestError.TYPE.NOT_FOUND,
//                                "User with ID {} does not exist.", userId)));
//            }
//
//            respJsonObje.put("companies", executeGetCompaniesQuery(conn, userId));
//        } catch (SQLException e) {
//            SQLManager.closeQuietly(conn);
//            return EndpointsResponseProcessor.createResponseFromCommonResponseBody(
//                    EndpointsResponseProcessor.processServerFatalEndpointsRequestErrorAndGetCommonResponseBody(
//                            new ServerFatalEndpointsRequestError(DATABASE_TRANSACTION,
//                                    "Failed to execute query in getCompaniesRequest(): {}", e.toString())));
//        } finally {
//            SQLManager.closeAllQuietly(reslSet, prepStmt);
//        }
//        respJsonObje.put("userId", userId);
//        return EndpointsResponseProcessor.createResponseWithJsonBodyAndStatusOk(respJsonObje);
//    }

    protected static JSONArray executeGetAllCompaniesQuery(Connection connection) throws SQLException {
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        JSONArray compsJsonArray = new JSONArray();
        try {
            JSONArray sqlObjesJsonArray = new JSONArray();
            String tbl1 = DbConstants.SQL.Companies.TBL_COMPANY;
            String tbl2 = DbConstants.SQL.Users.TBL_USER_EMPLOYEE;
            prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM (SELECT " +
                    tbl1 + ".id AS company_id," + tbl1 + ".name AS company_name," + tbl1 + ".created_at AS company_created_at," +
                    tbl1 + ".owner_user_employee_id," +
                    tbl2 + ".name AS owner_user_name," +
                    tbl2 + ".email_address AS owner_user_email_address," + tbl2 + ".phone_number AS owner_user_phone_number," +
                    tbl2 + ".first_name AS owner_user_first_name," + tbl2 + ".last_name AS owner_user_last_name" +
                    " FROM " + tbl1 + " JOIN " + tbl2 +
                    " ON owner_user_employee_id = " + tbl2 + ".id WHERE " + tbl1 + ".deleted_at IS NULL ORDER BY " + tbl1 + ".created_at DESC) sq;");
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                JSONObject sqlJsonObje = new JSONObject(reslSet.getString(1));
                sqlObjesJsonArray.put(sqlJsonObje);
            }
            tbl2 = DbConstants.SQL.Users.TBL_USER_SEARCH_FIRM;
            prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM (SELECT " +
                    tbl1 + ".id AS company_id," + tbl1 + ".name AS company_name," + tbl1 + ".created_at AS company_created_at," +
                    tbl1 + ".owner_user_search_firm_id," +
                    tbl2 + ".name AS owner_user_name," +
                    tbl2 + ".email_address AS owner_user_email_address," + tbl2 + ".phone_number AS owner_user_phone_number," +
                    tbl2 + ".first_name AS owner_user_first_name," + tbl2 + ".last_name AS owner_user_last_name" +
                    " FROM " + tbl1 + " JOIN " + tbl2 +
                    " ON owner_user_search_firm_id = " + tbl2 + ".id WHERE " + tbl1 + ".deleted_at IS NULL ORDER BY " + tbl1 + ".created_at DESC) sq;");
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                JSONObject sqlJsonObje = new JSONObject(reslSet.getString(1));
                sqlObjesJsonArray.put(sqlJsonObje);
            }
            for (int i = 0; i < sqlObjesJsonArray.length(); i++) {
                JSONObject sqlJsonObje = sqlObjesJsonArray.getJSONObject(i);

                JSONObject onwerUserJsonObje = new JSONObject();
                String systemAccountTypeFrmtd = null;
                String appAccountTypeFrmtd = null;
                if (sqlJsonObje.has("owner_user_employee_id")) {
                    systemAccountTypeFrmtd = "employee";
                    appAccountTypeFrmtd = "employee";
                } else if (sqlJsonObje.has("owner_user_search_firm_id")) {
                    systemAccountTypeFrmtd = "search_firm";
                    appAccountTypeFrmtd = "searchFirm";
                }
                onwerUserJsonObje.put("id", sqlJsonObje.getLong("owner_user_" + systemAccountTypeFrmtd + "_id"));
                onwerUserJsonObje.put("name", sqlJsonObje.getString("owner_user_name"));
                onwerUserJsonObje.put("emailAddress", sqlJsonObje.isNull("owner_user_email_address") ? JSONObject.NULL : sqlJsonObje.getString("owner_user_email_address"));
                onwerUserJsonObje.put("phoneNumber", sqlJsonObje.isNull("owner_user_phone_number") ? JSONObject.NULL : sqlJsonObje.getString("owner_user_phone_number"));
                onwerUserJsonObje.put("firstName", sqlJsonObje.getString("owner_user_first_name"));
                onwerUserJsonObje.put("lastName", sqlJsonObje.getString("owner_user_last_name"));
                onwerUserJsonObje.put("accountType", appAccountTypeFrmtd);
                sqlJsonObje.remove("owner_user_" + systemAccountTypeFrmtd + "_id");
                sqlJsonObje.remove("owner_user_name");
                sqlJsonObje.remove("owner_user_email_address");
                sqlJsonObje.remove("owner_user_phone_number");
                sqlJsonObje.remove("owner_user_first_name");
                sqlJsonObje.remove("owner_user_last_name");

                String createdAtStrn = sqlJsonObje.getString("company_created_at");
                sqlJsonObje.put("id", sqlJsonObje.getLong("company_id"));
                sqlJsonObje.put("name", sqlJsonObje.getString("company_name"));
                sqlJsonObje.put("created_at", createdAtStrn.replace("+00:00", "Z"));
                sqlJsonObje.remove("company_id");
                sqlJsonObje.remove("company_name");
                sqlJsonObje.remove("company_created_at");
                sqlJsonObje = JsonUtils.FormatUtils.formatKeysToCamelCase(sqlJsonObje);

                sqlJsonObje.put("ownerUser", onwerUserJsonObje);
                compsJsonArray.put(sqlJsonObje);
            }
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        return compsJsonArray;
    }

    protected static JSONArray executeGetCompaniesByIdsQuery(Connection connection, HashSet<Integer> idList) throws SQLException {
        return executeGetCompaniesByIdsQuery(connection, idList.stream().mapToInt(i->i).toArray());
    }

    protected static JSONArray executeGetCompaniesByIdsQuery(Connection connection, int[] ids) throws SQLException {
        PreparedStatement prepStmt = null;
        ResultSet reslSet = null;
        JSONArray compsJsonArray = new JSONArray();
        try {
            StringBuilder sqlInValues = new StringBuilder();
            for (int id : ids) {
                sqlInValues.append(id);
                sqlInValues.append(",");
            }
            String whereClause = "deleted_at IS NULL";
            if (sqlInValues.length() > 0) {
                sqlInValues.deleteCharAt(sqlInValues.length() - 1);
                whereClause += " AND id IN (" + sqlInValues + ")";
            }
            prepStmt = connection.prepareStatement("SELECT row_to_json(sq) FROM (SELECT * FROM " +
                    DbConstants.SQL.Companies.TBL_COMPANY + " WHERE " + whereClause + " ORDER BY created_at DESC) sq;");
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                JSONObject jsonObje = new JSONObject(reslSet.getString(1));
                jsonObje = formatCompanyJsonObject(jsonObje);
                compsJsonArray.put(jsonObje);
            }
        } finally {
            SQLManager.closeAllQuietly(reslSet, prepStmt);
        }
        return compsJsonArray;
    }

    protected static JSONObject executeGetCompanyByUserIdQuery(Connection connection, User.AccountType userAccountType, long userId) throws SQLException {
        ResultSet reslSet = null;
        try (PreparedStatement prepStmt = connection.prepareStatement(
                "SELECT row_to_json(sq) FROM ( SELECT * FROM " + DbConstants.SQL.Companies.TBL_COMPANY +
                        " WHERE owner_user_" + userAccountType.toString().toLowerCase() + "_id = ? ORDER BY created_at DESC ) sq;")) {
            prepStmt.setLong(1, userId);
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                JSONObject rowToJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                return formatCompanyJsonObject(rowToJsonObje);
            }
            SQLManager.closeQuietly(prepStmt);
        } finally {
            SQLManager.closeQuietly(reslSet);
        }
        return new JSONObject();
    }

    protected static JSONArray executeGetCompaniesForAssignedUserRecruiterIdQuery(Connection connection, long userRecruiterId) throws SQLException {
        JSONArray companiesJsonArray = new JSONArray();
        ResultSet reslSet = null;
        try (PreparedStatement prepStmt = connection.prepareStatement(
                "SELECT row_to_json(sq) FROM ( SELECT * FROM " + DbConstants.SQL.Companies.TBL_COMPANY +
                        " WHERE ? = ANY(assigned_user_recruiter_ids) ORDER BY created_at DESC ) sq;")) {
            prepStmt.setLong(1, userRecruiterId);
            reslSet = prepStmt.executeQuery();
            while (reslSet.next()) {
                JSONObject rowToJsonObje = new JSONObject(reslSet.getString("row_to_json"));
                rowToJsonObje = formatCompanyJsonObject(rowToJsonObje);
                companiesJsonArray.put(rowToJsonObje);
            }
            SQLManager.closeQuietly(prepStmt);
        } finally {
            SQLManager.closeQuietly(reslSet);
        }
        return companiesJsonArray;
    }

    public static CommonResponseBody executeInsertCompanyQuery(Connection conn, String name, String emailAddress,
                                                               String phoneNumber, String numberOfEmployeesRange,
                                                               User.AccountType ownerUserAccountType, long ownerUserId) throws SQLException {
        String phoneNumb = phoneNumber;
        if (phoneNumb != null && !phoneNumb.equals("")) {
            phoneNumb = phoneNumb.replaceAll("[^\\d]", "");
        }

        String systemName = AppStringUtils.createSystemNameFromName(name);
        PreparedStatement prepStmt = null;
        try {
            String columns = "name,system_name,email_address";
            String columnPlaceHolders = "?,?,?,?,?";
            if (phoneNumb != null && !phoneNumb.equals("")) {
                columns += ",country_code,phone_number";
                columnPlaceHolders += ",?,?";
            }
            columns += ",number_of_employees_range,owner_user_" + ownerUserAccountType.toString().toLowerCase() + "_id";
            prepStmt = conn.prepareStatement("INSERT INTO " + DbConstants.SQL.Companies.TBL_COMPANY +
                    " (" + columns + ") VALUES (" + columnPlaceHolders + ")");
            int index = 1;
            prepStmt.setString(index++, name);
            prepStmt.setString(index++, systemName);
            prepStmt.setString(index++, emailAddress);
            if (phoneNumb != null && !phoneNumb.equals("")) {
                prepStmt.setInt(index++, 1);
                prepStmt.setString(index++, phoneNumber);
            }
            prepStmt.setObject(index++, numberOfEmployeesRange, java.sql.Types.OTHER);
            prepStmt.setLong(index++, ownerUserId);
            prepStmt.executeUpdate();
        } finally {
            SQLManager.closeQuietly(prepStmt);
        }
        return new CommonResponseBody();
    }

    private static JSONObject formatCompanyJsonObject(JSONObject jsonObje) {
        String createdAtStrn = jsonObje.getString("created_at");
        jsonObje.put("created_at", createdAtStrn.replace("+00:00", "Z"));
        jsonObje.remove("owner_user_employee_id");
        jsonObje.remove("owner_user_search_firm_id");
        // We don't use "assigned_user_recruiter_ids" in the app anymore, but we keep it in the database in case it is
        // needed in the future. "system_name" and the other ones after it are also not currently used.
        jsonObje.remove("assigned_user_recruiter_ids");
        jsonObje.remove("system_name");
        jsonObje.remove("email_address");
        jsonObje.remove("country_code");
        jsonObje.remove("phone_number");
        jsonObje.remove("description");
        jsonObje.remove("deleted_at");
        jsonObje = JsonUtils.FormatUtils.formatKeysToCamelCase(jsonObje);
        return jsonObje;
    }

}
