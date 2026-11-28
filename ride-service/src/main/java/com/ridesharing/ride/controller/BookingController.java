package com.ridesharing.ride.controller;

import com.ridesharing.ride.dto.BookingRequest;
import com.ridesharing.ride.dto.DriverBookingResponse;
import com.ridesharing.ride.entity.Booking;
import com.ridesharing.ride.service.BookingService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

	private final BookingService bookingService;

	public BookingController(BookingService bookingService) {
		this.bookingService = bookingService;
	}

	// =========================================================
	// CREATE BOOKING
	// =========================================================

	@PostMapping
	public Booking createBooking(@RequestBody BookingRequest request) {

		return bookingService.createBooking(request);
	}

	// =========================================================
	// GET CURRENT DRIVER BOOKINGS
	// =========================================================

	@GetMapping("/driver")
	public List<DriverBookingResponse> getDriverBookings() {

		return bookingService.getBookingsByDriver();
	}

	// =========================================================
	// GET CURRENT PASSENGER BOOKINGS
	// =========================================================

	@GetMapping("/passenger")
	public List<Booking> getMyPassengerBookings() {

		return bookingService.getBookingsByCurrentPassenger();
	}

	// =========================================================
	// GET BOOKINGS BY RIDE
	// =========================================================

	@GetMapping("/ride/{rideId}")
	public List<Booking> getRideBookings(@PathVariable Long rideId) {

		return bookingService.getBookingsByRide(rideId);
	}

	// =========================================================
	// GET BOOKING BY ID
	// =========================================================

	@GetMapping("/{id}")
	public Booking getBooking(@PathVariable Long id) {

		return bookingService.getBookingById(id);
	}

	// =========================================================
	// ACCEPT BOOKING
	// =========================================================

	@PutMapping("/{id}/accept")
	public Booking acceptBooking(@PathVariable Long id) {

		return bookingService.acceptBooking(id);
	}

	// =========================================================
	// REJECT BOOKING
	// =========================================================

	@PutMapping("/{id}/reject")
	public Booking rejectBooking(@PathVariable Long id) {

		return bookingService.rejectBooking(id);
	}

	// =========================================================
	// CANCEL BOOKING
	// =========================================================

	@PutMapping("/{id}/cancel")
	public Booking cancelBooking(@PathVariable Long id) {

		return bookingService.cancelBooking(id);
	}
}