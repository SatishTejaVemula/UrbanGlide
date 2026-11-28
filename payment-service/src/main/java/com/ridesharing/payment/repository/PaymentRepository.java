package com.ridesharing.payment.repository;

import com.ridesharing.payment.entity.Payment;
import com.ridesharing.payment.entity.PaymentStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

	List<Payment> findByPassengerId(Long passengerId);

	List<Payment> findByRideId(Long rideId);

	Optional<Payment> findByRideIdAndPaymentStatus(Long rideId, PaymentStatus paymentStatus);

	boolean existsByRideIdAndPaymentStatus(Long rideId, PaymentStatus paymentStatus);

	Optional<Payment> findByBookingId(Long bookingId);

	boolean existsByBookingIdAndPaymentStatus(Long bookingId, PaymentStatus paymentStatus);
}