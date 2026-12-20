package com.easyjobfill.backend.model;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;

import java.util.Date;

/**
 * The user log
 */
@JsonAutoDetect
@JsonSerialize(using = UserLogSerializer.class)
@JsonDeserialize(using = UserLogDeserializer.class)
public class UserLog {
    private long mUserId;
    private Date mChangedNameAt;
    private Date mCreatedGeofenceAt;
    private Date mCreatedGeofencePollAt;
    private Date mCreatedGeofenceTopicAt;

    public UserLog() { }

    public UserLog(long userId, Date changedNameAt, Date createdGeofenceAt, Date createdGeofencePollAt, Date createdGeofenceTopicAt) {
        mUserId = userId;
        mChangedNameAt = changedNameAt;
        mCreatedGeofenceAt = createdGeofenceAt;
        mCreatedGeofencePollAt = createdGeofencePollAt;
        mCreatedGeofenceTopicAt = createdGeofenceTopicAt;
    }

    public long getUserId() {
        return mUserId;
    }

    public void setUserId(long userId) {
        mUserId = userId;
    }

    public Date getChangedNameAt() {
        return mChangedNameAt;
    }

    public void setChangedNameAt(Date changedNameAt) {
        mChangedNameAt = changedNameAt;
    }

    public Date getCreatedGeofenceAt() {
        return mCreatedGeofenceAt;
    }

    public void setCreatedGeofenceAt(Date createdGeofenceAt) {
        mCreatedGeofenceAt = createdGeofenceAt;
    }

    public Date getCreatedGeofencePollAt() {
        return mCreatedGeofencePollAt;
    }

    public void setCreatedGeofencePollAt(Date createdGeofencePollAt) {
        mCreatedGeofencePollAt = createdGeofencePollAt;
    }

    public Date getCreatedGeofenceTopicAt() {
        return mCreatedGeofenceTopicAt;
    }

    public void setCreatedGeofenceTopicAt(Date createdGeofenceTopicAt) {
        mCreatedGeofenceTopicAt = createdGeofenceTopicAt;
    }

}
