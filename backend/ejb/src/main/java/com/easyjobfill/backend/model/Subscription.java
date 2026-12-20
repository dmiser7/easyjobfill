package com.easyjobfill.backend.model;

import com.fasterxml.jackson.annotation.JsonAutoDetect;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import com.fasterxml.jackson.databind.annotation.JsonSerialize;

import java.math.BigDecimal;
import java.util.Date;

/**
 * A subscription
 */
@JsonAutoDetect
@JsonSerialize(using = SubscriptionSerializer.class)
@JsonDeserialize(using = SubscriptionDeserializer.class)
public class Subscription {
    public enum Type {
        BASIC,
        SEMI_PRO,
        PRO;
    }
    public enum Status {
        ACTIVE, INACTIVE;
    }
    public enum PaymentMethod {
        CREDIT_CARD,
        PAYPAL;
    }
    public enum PaymentFrequency {
        WEEKLY,
        BI_WEEKLY,
        MONTHLY,
        YEARLY;
    }

    private long id;
    private Type type;
    private Status status;
    private PaymentMethod paymentMethod;
    private PaymentFrequency paymentFrequency;
    private BigDecimal amountPaid;
    private Date createdAt;
    private Date canceledAt;
    private long userId;

    public Subscription() { }

    public Subscription(long id, Type type, Status status,
                        PaymentMethod paymentMethod, PaymentFrequency paymentFrequency, BigDecimal amountPaid,
                        Date createdAt, Date canceledAt, long userId) {
        this.id = id;
        this.type = type;
        this.status = status;
        this.paymentMethod = paymentMethod;
        this.paymentFrequency = paymentFrequency;
        this.amountPaid = amountPaid;
        this.createdAt = createdAt;
        this.canceledAt = canceledAt;
        this.userId = userId;
    }

    public long getId() {
        return id;
    }

    public void setId(long id) {
        this.id = id;
    }

    public Type getType() {
        return type;
    }

    public void setType(Type type) {
        this.type = type;
    }

    public Status getStatus() {
        return status;
    }

    public void setStatus(Status status) {
        this.status = status;
    }

    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(PaymentMethod paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public PaymentFrequency getPaymentFrequency() {
        return paymentFrequency;
    }

    public void setPaymentFrequency(PaymentFrequency paymentFrequency) {
        this.paymentFrequency = paymentFrequency;
    }

    public BigDecimal getAmountPaid() {
        return amountPaid;
    }

    public void setAmountPaid(BigDecimal amountPaid) {
        this.amountPaid = amountPaid;
    }

    public Date getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Date createdAt) {
        this.createdAt = createdAt;
    }

    public Date getCanceledAt() {
        return canceledAt;
    }

    public void setCanceledAt(Date canceledAt) {
        this.canceledAt = canceledAt;
    }

    public long getUserId() {
        return userId;
    }

    public void setUserId(long userId) {
        this.userId = userId;
    }

}
