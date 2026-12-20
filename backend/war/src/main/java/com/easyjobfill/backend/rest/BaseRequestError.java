package com.easyjobfill.backend.rest;

/**
 * The base request error
 */
public interface BaseRequestError {

    interface BaseType { }

    BaseType getType();
    String getMessage();

}
