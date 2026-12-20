package com.easyjobfill.backend.model;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;

import java.util.Date;

/**
 * A message
 */
@JsonAutoDetect
@JsonSerialize(using = MessageSerializer.class)
@JsonDeserialize(using = MessageDeserializer.class)
public class Message {
    public enum Status {
        SENT, DELIVERED;
    }

    private long id;
    private String messageText;
    private User sentFromUser;
    private User sentToUser;
    private Status status;
    private Date sentAt;

    public Message() { }

    public Message(long id, String messageText, User sentFromUser, User sentToUser, Status status, Date sentAt) {
        this.id = id;
        this.messageText = messageText;
        this.sentFromUser = sentFromUser;
        this.sentToUser = sentToUser;
        this.status = status;
        this.sentAt = sentAt;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public String getMessageText() {
        return messageText;
    }

    public void setMessageText(String messageText) {
        this.messageText = messageText;
    }

    public User getSentFromUser() {
        return sentFromUser;
    }

    public void setSentFromUser(User sentFromUser) {
        this.sentFromUser = sentFromUser;
    }

    public User getSentToUser() {
        return sentToUser;
    }

    public void setSentToUser(User sentToUser) {
        this.sentToUser = sentToUser;
    }

    public Status getStatus() {
        return status;
    }

    public void setStatus(Status status) {
        this.status = status;
    }

    public Date getSentAt() {
        return sentAt;
    }

    public void setSentAt(Date sentAt) {
        this.sentAt = sentAt;
    }
    
}
