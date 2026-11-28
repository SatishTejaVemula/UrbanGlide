package com.ridesharing.payment.dto;

import jakarta.validation.constraints.NotNull;

public class PaymentSimulationRequest {

    @NotNull(message = "Payment success result is required")
    private Boolean success;

    public Boolean getSuccess() {
        return success;
    }

    public void setSuccess(Boolean success) {
        this.success = success;
    }
}
