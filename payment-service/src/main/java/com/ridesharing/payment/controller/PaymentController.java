package com.ridesharing.payment.controller;

import com.ridesharing.payment.dto.PaymentRequest;
import com.ridesharing.payment.entity.Payment;
import com.ridesharing.payment.service.PaymentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    // CREATE PAYMENT
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Payment createPayment(
            @Valid @RequestBody PaymentRequest request) {

        return paymentService.createPayment(request);
    }

    // SIMULATE PAYMENT
    @PostMapping("/{paymentId}/simulate")
    public Payment simulatePayment(
            @PathVariable Long paymentId) {

        return paymentService.simulatePayment(paymentId);
    }

    // GET PAYMENT BY ID
    @GetMapping("/{paymentId}")
    public Payment getPaymentById(
            @PathVariable Long paymentId) {

        return paymentService.getPaymentById(paymentId);
    }

    // GET CURRENT PASSENGER PAYMENTS
    @GetMapping("/my")
    public List<Payment> getMyPayments() {

        return paymentService.getMyPayments();
    }

    // GET CURRENT PASSENGER PAYMENTS BY RIDE
    @GetMapping("/ride/{rideId}")
    public List<Payment> getMyPaymentsByRide(
            @PathVariable Long rideId) {

        return paymentService.getMyPaymentsByRide(rideId);
    }

    // ADMIN: GET ALL PAYMENTS
    @GetMapping("/admin/all")
    public List<Payment> getAllPayments() {

        return paymentService.getAllPayments();
    }

    // ADMIN: REFUND PAYMENT
    @PutMapping("/admin/{paymentId}/refund")
    public Payment refundPayment(
            @PathVariable Long paymentId) {

        return paymentService.refundPayment(paymentId);
    }
}