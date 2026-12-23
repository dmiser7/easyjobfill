package com.easyjobfill.backend.rest;

import com.easyjobfill.backend.configuration.ConfigurationsManager;
import com.easyjobfill.backend.database.DbConstants;
import com.easyjobfill.backend.database.SQLManager;
import com.easyjobfill.backend.servlets.SimpleServlet;
import com.easyjobfill.backend.util.DevLogger;
import org.jboss.resteasy.plugins.interceptors.CorsFilter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import javax.ws.rs.ApplicationPath;
import javax.ws.rs.core.Application;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.util.HashSet;
import java.util.Set;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@ApplicationPath("/")
public class RestApplication extends Application {
    private static final Logger LOGGER = LoggerFactory.getLogger(RestApplication.class);
    public static final ExecutorService EXECUTOR_SERVICE = Executors.newFixedThreadPool(4);
    private Set<Object> mSingletons = new HashSet<>();
    private Set<Class<?>> mEmpty = new HashSet<>();

    static {
        try {
            ConfigurationsManager.initConfigurations(ConfigurationsEndpoint.executeConfigurationsQuery(null));
        } catch (SQLException e) {
            LOGGER.error("Failed to initialize configurations in RestApplication: {}", e.toString());
        }
    }

    public RestApplication() {
        mSingletons.add(new InitialEndpoint());
        mSingletons.add(new ConfigurationsEndpoint());
        mSingletons.add(new ContactUsEndpoint());
        mSingletons.add(new AgreementsEndpoint());
        mSingletons.add(new UsersEndpoint());
        mSingletons.add(new UserFavoritesEndpoint());
        mSingletons.add(new VerificationEndpoint());
        mSingletons.add(new UserRecruiterSubscriptionsEndpoint());
        mSingletons.add(new CandidatesEndpoint());
        mSingletons.add(new JobsEndpoint());
        mSingletons.add(new FilesEndpoint());
        mSingletons.add(new MessagesEndpoint());
        mSingletons.add(new StripeWebhookEndpoint());
        mSingletons.add(new PingEndpoint());
        mSingletons.add(new SimpleServlet());
        mSingletons.add(new AdminEndpoint());
        mSingletons.add(new AppSettingsEndpoint());
        mSingletons.add(new ClientLogsEndpoint());
        mSingletons.add(new RequestProxyEndpoint());

        // This is a temporary SQL query just to initialize the data source so we can check for connection leaks
        // in the app. This should be removed once we find all the connection leaks.
        /*
        DevLogger.log("REST APPLICATION: Num active and idle SQL connections: before query: ",
                SQLManager.sDataSource.getHikariPoolMXBean().getActiveConnections()+" | "+SQLManager.sDataSource.getHikariPoolMXBean().getIdleConnections());
        PreparedStatement prepStmt;
        try (Connection conn = SQLManager.getConnection(true)) {
            prepStmt = conn.prepareStatement("SELECT id FROM " + DbConstants.SQL.Users.TBL_USER_EMPLOYEE + " WHERE id = ?");
            prepStmt.setLong(1, 1L);
            prepStmt.executeQuery();
        } catch (SQLException e) { }
        DevLogger.log("REST APPLICATION: Num active and idle SQL connections: after query: ",
                SQLManager.sDataSource.getHikariPoolMXBean().getActiveConnections()+" | "+SQLManager.sDataSource.getHikariPoolMXBean().getIdleConnections());
         */

        // Must enable CORS for requests to work through the browser.
        CorsFilter corsFilter = new CorsFilter();
        corsFilter.getAllowedOrigins().add("*");
        //corsFilter.getAllowedOrigins().add(BackendConstants.CONNECTED_SERVER == BackendConstants.Server.LOCAL ? "*" : "easyjobfill.com");
        corsFilter.setAllowedMethods("OPTIONS, GET, POST, DELETE, PUT, PATCH");
        mSingletons.add(corsFilter);
    }

    @Override
    public Set<Class<?>> getClasses() {
        return mEmpty;
    }

    @Override
    public Set<Object> getSingletons() {
        return mSingletons;
    }

}
