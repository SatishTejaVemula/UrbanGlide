package com.ridesharing.payment.dto;

import com.ridesharing.payment.entity.PaymentMethod;

import jakarta.validation.constraints.NotNull;

public class PaymentRequest {

	@NotNull(message = "Booking ID is required")
	private Long bookingId;

	@NotNull(message = "Payment method is required")
	private PaymentMethod paymentMethod;

	public PaymentRequest() {
	}

	public Long getBookingId() {
		return bookingId;
	}

	public void setBookingId(Long bookingId) {
		this.bookingId = bookingId;
	}

	public PaymentMethod getPaymentMethod() {
		return paymentMethod;
	}

	public void setPaymentMethod(PaymentMethod paymentMethod) {
		this.paymentMethod = paymentMethod;
	}
}