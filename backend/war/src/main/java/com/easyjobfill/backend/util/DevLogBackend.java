package com.easyjobfill.backend.util;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.MultivaluedMap;
import java.sql.ResultSet;
import java.sql.ResultSetMetaData;
import java.sql.SQLException;
import java.util.List;
import java.util.Map;

/**
 * Util class for REST development testing
 */
public class DevLogBackend {

    public static class Rest {

        public static void printRequestHeaders(HttpHeaders hh, HttpServletRequest req) {
            MultivaluedMap<String, String> map = hh.getRequestHeaders();
            if (req != null) {
                System.out.println("\n======  Request headers for " + req.getRequestURI() + "  ======");
            } else {
                System.out.println("\n======  Request headers  ======");
            }
            for (Map.Entry<String,List<String>> header : map.entrySet()) {
                for (Object value : header.getValue()) {
                    System.out.println(header.getKey() + ": " + value.toString());
                }
            }
            if (req != null) {
                System.out.println("======  ! Request headers for " + req.getRequestURI() + "  ======");
            } else {
                System.out.println("======  ! Request headers  ======");
            }
        }

    }

    public static class SQL {

        public static void printSQLResultSetColumns(ResultSet resultSet) {
            System.out.println("\n======  SQL ResultSet Columns  ======");
            try {
                ResultSetMetaData rsmd = null;
                rsmd = resultSet.getMetaData();
                int columnCount = rsmd.getColumnCount();
                for (int i = 1; i <= columnCount; i++ ) {
                    System.out.println(rsmd.getColumnName(i));
                }
            } catch (SQLException e) {
                System.out.println("Failed to print column names of result set: " + e.toString());
            }
            System.out.println("\n======  ! SQL ResultSet Columns  ======");
        }

    }

}
