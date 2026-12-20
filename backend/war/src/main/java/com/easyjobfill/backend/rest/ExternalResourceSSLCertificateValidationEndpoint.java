package com.easyjobfill.backend.rest;

import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.*;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.HttpHeaders;
import javax.ws.rs.core.Response;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileNotFoundException;

/**
 * The external resource SSL certificate validation endpoint
 */
@Path("/.well-known")
public class ExternalResourceSSLCertificateValidationEndpoint {

    @GET
    @Path("/pki-validation/AFEDA974EEF096F6CBCB7619B03095E4.txt")
    @Consumes("application/json") @Produces("audio/x-mpegurl")
    public Response getLifeFileHlsFileRequest(@Context HttpServletRequest reqs, @Context HttpHeaders hh) {
        FileInputStream fis;
        try {
            fis = new FileInputStream(new File("/home/default/remote-server-data/AFEDA974EEF096F6CBCB7619B03095E4.txt"));
        } catch (FileNotFoundException e) {
            throw new RuntimeException(e);
        }
        return EndpointsResponseProcessor.createResponseWithFileAndStatusOk(fis, "AFEDA974EEF096F6CBCB7619B03095E4.txt");
    }

}
