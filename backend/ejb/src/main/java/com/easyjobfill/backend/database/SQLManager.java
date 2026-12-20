package com.easyjobfill.backend.database;

import com.easyjobfill.backend.base.BackendConstants;
import com.easyjobfill.backend.util.Logger;
import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;

import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

/**
 * The SQL manager
 */
public class SQLManager {
    private static final Logger LOGGER = new Logger(SQLManager.class);
    /**
     * The IP address of the PostgreSQL server on the local server.
     */
    private static final String LOCAL_IP_ADDRESS = "127.0.0.1";
    /**
     * The IP address of the PostgreSQL server on the server.
     */
    private static final String SERVER_IP_ADDRESS = "127.0.0.1";

    /**
     * The maximum connection pool size
     */
    /*
        Note: Setting the maximum connection pool size too high may result in error
              "org.postgresql.util.PSQLException: FATAL: remaining connection slots are reserved for non-replication superuser connections"
              This depends on the amount of RAM you have. If you don't have enough RAM, setting this too
              high will result in this error.
    */
    private static final int MAXIMUM_CONNECTION_POOL_SIZE = (BackendConstants.CONNECTED_SERVER == BackendConstants.Server.LOCAL) ? 5 : 12;

    private static HikariDataSource sDataSource;

    static {
        boolean initializationError = false;
        LOGGER.info("Initializing {}", SQLManager.class.getSimpleName());
        String jdbcDriverClass = "org.postgresql.Driver";

        LOGGER.debug("Loading JDBC driver {}", jdbcDriverClass);
        try {
            Class.forName(jdbcDriverClass);
        } catch (ClassNotFoundException e) {
            LOGGER.error("Failed to load JDBC driver {}", e.toString());
            initializationError = true;
        }

        if (!initializationError) {
            String servAdrs;
            if (BackendConstants.CONNECTED_SERVER == BackendConstants.Server.LOCAL) {
                servAdrs = LOCAL_IP_ADDRESS;
            } else {
                servAdrs = SERVER_IP_ADDRESS;
            }
            String connUrl = "jdbc:postgresql://" + servAdrs + ":5432/" +
                    DbConstants.SQL.DATABASE_NAME +
                    "?" + "user=" + DbConstants.SQL.USER_NAME +
                    ( (BackendConstants.CONNECTED_SERVER == BackendConstants.Server.PRODUCTION && DbConstants.SQL.USER_PASSWORD != null) ? "&password=" + DbConstants.SQL.USER_PASSWORD : "" ) +
                    "&" + "useUnicode=true" +
                    "&" + "characterEncoding=UTF-8" +
                    "&" + "failOverReadOnly=false";
            //DevLogger.log("",connUrl);

            LOGGER.debug("Connecting to PostgreSQL server with URL {}.", connUrl);
            try {
                HikariConfig hikariConfig = new HikariConfig();
                hikariConfig.setJdbcUrl(connUrl);
                // Need to reset auto commit back to false as it gets set to true for connections in the app.
                hikariConfig.setAutoCommit(false);
                hikariConfig.setMaximumPoolSize(MAXIMUM_CONNECTION_POOL_SIZE);
                hikariConfig.setMaxLifetime(30 * 60000); // 60000ms = 1 minute
                hikariConfig.addDataSourceProperty("cachePrepStmts", "true");
                hikariConfig.addDataSourceProperty("prepStmtCacheSize", "250");
                hikariConfig.addDataSourceProperty("prepStmtCacheSqlLimit", "2048");
                //hikariConfig.addDataSourceProperty("leakDetectionThreshold", "5");
                // Set the leak detection threshold to watch for connection leaks every 60 seconds.
                hikariConfig.setLeakDetectionThreshold(60 * 1000); // milliseconds
                hikariConfig.setConnectionTimeout(120 * 1000);
                // Set auto commit to false because whenever a connection is released and auto commit for it was set to
                // false, HikariCP resets it to the default, decreasing performance. Since most connections are created
                // with auto commit set to false, we set this property to false.
                hikariConfig.addDataSourceProperty("autoCommit", "false");

                // setConnectionTestQuery needed to fix the following bug:
                // "Failed to initialize pool: Method org.postgresql.jdbc4.Jdbc4Connection.isValid(int) is not yet implemented"
                //hikariConfig.setConnectionTestQuery("SELECT * FROM " + DbConstants.SQL.Users.TBL_USER_AUTHENTICATION_KEY);
                sDataSource = new HikariDataSource(hikariConfig);
            } catch (Exception e) {
                LOGGER.error("Failed to create SQL connection pool: {}", e.toString());
                initializationError = true;
            }
        }

        if (!initializationError) {
            LOGGER.info("SQLManager initialized");
        } else {
            LOGGER.error("SQLManager failed to initialize");
        }
    }

    /**
     * Create and return a connection to the PostgreSQL database.
     * @param autoCommit Whether to commit each individual statement in its own transaction
     * @return SQL Connection
     * @throws SQLException if connection fails
     */
    public static Connection getConnection(boolean autoCommit) throws SQLException {
        Connection conn;
        try {
            conn = sDataSource.getConnection();
            conn.setAutoCommit(autoCommit);
        } catch (SQLException e) {
            LOGGER.error("Failed to get SQL connection: {}", e.toString());
            throw e;
        }
        return conn;
    }

    /**
     * Create and return a connection to the PostgreSQL database.
     * @return SQL Connection
     * @throws SQLException if connection fails
     */
    public static Connection getConnectionTEST() throws SQLException {
        Connection conn;
        try {
            conn = sDataSource.getConnection();
        } catch (SQLException e) {
            LOGGER.error("Failed to get SQL connection: {}", e.toString());
            throw e;
        }
        return conn;
    }

    public static void closeAllQuietly(ResultSet resultSet, Statement... statements) {
        closeQuietly(resultSet);
        for (Statement stmt : statements) {
            closeQuietly(stmt);
        }
    }

    public static void closeQuietly(ResultSet resultSet) {
        try { resultSet.close(); } catch (Exception ignored) { }
    }

    public static void closeQuietly(Statement statement) {
        try { statement.close(); } catch (Exception ignored) { }
    }

    public static void closeQuietly(Connection connection) {
        try {
            connection.close();
        } catch (Exception ignored) { }
    }

}




// In the future, attempt to further optimize PostgreSQL with these steps:
// http://www.precisejava.com/javaperf/j2ee/JDBC.htm#JDBC103
