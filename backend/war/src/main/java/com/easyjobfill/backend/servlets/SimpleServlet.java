package com.easyjobfill.backend.servlets;

import javax.servlet.GenericServlet;
import javax.servlet.ServletException;
import javax.servlet.ServletRequest;
import javax.servlet.ServletResponse;
import java.io.IOException;

/**
 * This servlet is created just to prevent the following WildFly log message:
 *     java.lang.IllegalArgumentException: UT000068: Servlet path match failed
 */
public class SimpleServlet extends GenericServlet {

    @Override
    public void service(ServletRequest servletRequest, ServletResponse servletResponse) throws ServletException, IOException {

    }

}
