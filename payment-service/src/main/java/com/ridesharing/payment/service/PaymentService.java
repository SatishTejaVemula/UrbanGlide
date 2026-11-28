package com.ridesharing.payment.service;

import com.ridesharing.payment.client.BookingClient;
import com.ridesharing.payment.client.UserClient;
import com.ridesharing.payment.dto.BookingResponse;
import com.ridesharing.payment.dto.PaymentRequest;
import com.ridesharing.payment.dto.UserProfileResponse;
import com.ridesharing.payment.entity.Payment;
import com.ridesharing.payment.entity.PaymentStatus;
import com.ridesharing.payment.repository.PaymentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class PaymentService {

	private final PaymentRepository paymentRepository;
	private final UserClient userClient;
	private final BookingClient bookingClient;

	public PaymentService(PaymentRepository paymentRepository, UserClient userClient, BookingClient bookingClient) {

		this.paymentRepository = paymentRepository;
		this.userClient = userClient;
		this.bookingClient = bookingClient;
	}

	// =====================================================
	// GET CURRENT AUTHENTICATED PASSENGER
	// =====================================================

	private UserProfileResponse getCurrentPassenger() {

		UserProfileResponse user = userClient.getMyProfile();

		if (user == null || user.getId() == null) {
			throw new RuntimeException("User profile not found");
		}

		if (!"PASSENGER".equalsIgnoreCase(user.getRole())) {
			throw new RuntimeException("Only passengers can perform this operation");
		}

		return user;
	}

	// =====================================================
	// VERIFY BOOKING OWNERSHIP
	// =====================================================

	private BookingResponse verifyBookingOwnership(Long bookingId, Long passengerId) {

		BookingResponse booking = bookingClient.getBooking(bookingId);

		if (booking == null) {
			throw new RuntimeException("Booking not found");
		}

		System.out.println("========== BOOKING DEBUG ==========");
		System.out.println("Requested Booking ID: " + bookingId);
		System.out.println("Returned Booking ID: " + booking.getId());
		System.out.println("Booking Passenger ID: " + booking.getPassengerId());
		System.out.println("Current Passenger ID: " + passengerId);
		System.out.println("Booking Status: " + booking.getStatus());
		System.out.println("===================================");

		if (booking.getPassengerId() == null || !passengerId.equals(booking.getPassengerId())) {

			throw new RuntimeException("You are not authorized to access this booking");
		}

		return booking;
	}

	// =====================================================
	// CREATE PAYMENT
	// =====================================================

	@Transactional
	public Payment createPayment(PaymentRequest request) {

		if (request == null || request.getBookingId() == null) {
			throw new RuntimeException("Booking ID is required");
		}

		if (request.getPaymentMethod() == null) {
			throw new RuntimeException("Payment method is required");
		}

		UserProfileResponse user = getCurrentPassenger();

		BookingResponse booking = verifyBookingOwnership(request.getBookingId(), user.getId());

		if (!"CONFIRMED".equalsIgnoreCase(booking.getStatus())) {
			throw new RuntimeException("Payment is allowed only for confirmed bookings");
		}

		if (booking.getTotalPrice() == null || booking.getTotalPrice() <= 0) {
			throw new RuntimeException("Invalid booking amount");
		}

		if (paymentRepository.existsByBookingIdAndPaymentStatus(booking.getId(), PaymentStatus.SUCCESS)) {

			throw new RuntimeException("Payment has already been completed for this booking");
		}

		Payment payment = new Payment();

		payment.setBookingId(booking.getId());
		payment.setRideId(booking.getRideId());
		payment.setPassengerId(user.getId());

		payment.setAmount(BigDecimal.valueOf(booking.getTotalPrice()));

		payment.setPaymentMethod(request.getPaymentMethod());
		payment.setPaymentStatus(PaymentStatus.PENDING);
		payment.setPaymentDate(LocalDateTime.now());
		System.out.println("========== PAYMENT SAVE DEBUG ==========");
		System.out.println("Booking ID: " + payment.getBookingId());
		System.out.println("Ride ID: " + payment.getRideId());
		System.out.println("Passenger ID: " + payment.getPassengerId());
		System.out.println("Amount: " + payment.getAmount());
		System.out.println("=========================================");

		return paymentRepository.save(payment);
	}

	// =====================================================
	// SIMULATE PAYMENT
	// =====================================================

	@Transactional
	public Payment simulatePayment(Long paymentId) {

		UserProfileResponse user = getCurrentPassenger();

		Payment payment = paymentRepository.findById(paymentId)
				.orElseThrow(() -> new RuntimeException("Payment not found"));

		if (!user.getId().equals(payment.getPassengerId())) {
			throw new RuntimeException("You are not authorized to simulate this payment");
		}

		if (payment.getPaymentStatus() != PaymentStatus.PENDING) {
			throw new RuntimeException("Only pending payments can be simulated");
		}

		// Server-controlled demo outcome: 90% success probability.
		boolean success = ThreadLocalRandom.current().nextInt(100) < 90;

		if (success) {

			payment.setPaymentStatus(PaymentStatus.SUCCESS);

			payment.setTransactionId("SIM-" + UUID.randomUUID());

			payment.setFailureReason(null);

		} else {

			payment.setPaymentStatus(PaymentStatus.FAILED);

			payment.setFailureReason("Simulated payment failure");
		}

		payment.setPaymentDate(LocalDateTime.now());

		return paymentRepository.save(payment);
	}

	// =====================================================
	// GET PAYMENT BY ID
	// =====================================================

	public Payment getPaymentById(Long paymentId) {

		UserProfileResponse user = getCurrentPassenger();

		Payment payment = paymentRepository.findById(paymentId)
				.orElseThrow(() -> new RuntimeException("Payment not found"));

		if (!user.getId().equals(payment.getPassengerId())) {
			throw new RuntimeException("You are not authorized to view this payment");
		}

		return payment;
	}

	// =====================================================
	// GET CURRENT PASSENGER PAYMENTS
	// =====================================================

	public List<Payment> getMyPayments() {

		UserProfileResponse user = getCurrentPassenger();

		return paymentRepository.findByPassengerId(user.getId());
	}

	// =====================================================
	// GET PAYMENTS BY RIDE
	// =====================================================

	public List<Payment> getMyPaymentsByRide(Long rideId) {

		UserProfileResponse user = getCurrentPassenger();

		return paymentRepository.findByRideId(rideId).stream()
				.filter(payment -> user.getId().equals(payment.getPassengerId())).toList();
	}

	// =====================================================
	// ADMIN: GET ALL PAYMENTS
	// =====================================================

	public List<Payment> getAllPayments() {

		return paymentRepository.findAll();
	}

	// =====================================================
	// ADMIN: REFUND PAYMENT
	// =====================================================

	@Transactional
	public Payment refundPayment(Long paymentId) {

		Payment payment = paymentRepository.findById(paymentId)
				.orElseThrow(() -> new RuntimeException("Payment not found"));

		if (payment.getPaymentStatus() != PaymentStatus.SUCCESS) {
			throw new RuntimeException("Only successful payments can be refunded");
		}

		payment.setPaymentStatus(PaymentStatus.REFUNDED);

		return paymentRepository.save(payment);
	}
}