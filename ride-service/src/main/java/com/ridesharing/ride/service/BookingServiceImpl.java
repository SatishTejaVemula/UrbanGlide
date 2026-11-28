package com.ridesharing.ride.service;

import com.ridesharing.ride.client.UserClient;
import com.ridesharing.ride.dto.BookingRequest;
import com.ridesharing.ride.dto.DriverBookingResponse;
import com.ridesharing.ride.dto.UserProfileResponse;
import com.ridesharing.ride.entity.Booking;
import com.ridesharing.ride.entity.Ride;
import com.ridesharing.ride.repository.BookingRepository;
import com.ridesharing.ride.repository.RideRepository;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class BookingServiceImpl implements BookingService {

	private final BookingRepository bookingRepository;
	private final RideRepository rideRepository;
	private final UserClient userClient;

	public BookingServiceImpl(BookingRepository bookingRepository, RideRepository rideRepository,
			UserClient userClient) {
		this.bookingRepository = bookingRepository;
		this.rideRepository = rideRepository;
		this.userClient = userClient;
	}

	// =========================================================
	// CREATE BOOKING
	// =========================================================

	@Override
	@Transactional
	public Booking createBooking(BookingRequest request) {

		System.out.println("========================================");
		System.out.println("CREATING BOOKING");

		if (request == null) {
			throw new RuntimeException("Booking request is required");
		}

		if (request.getRideId() == null) {
			throw new RuntimeException("Ride ID is required");
		}

		if (request.getPassengerId() == null) {
			throw new RuntimeException("Passenger ID is required");
		}

		if (request.getSeatsBooked() == null || request.getSeatsBooked() <= 0) {
			throw new RuntimeException("Seats booked must be greater than zero");
		}

		// -----------------------------------------------------
		// GET RIDE
		// -----------------------------------------------------

		Ride ride = rideRepository.findById(request.getRideId())
				.orElseThrow(() -> new RuntimeException("Ride not found"));

		System.out.println("Ride ID: " + ride.getId());

		System.out.println("Available seats: " + ride.getAvailableSeats());

		// -----------------------------------------------------
		// CHECK RIDE STATUS
		// -----------------------------------------------------

		if (ride.getStatus() == null) {
			throw new RuntimeException("Ride status is invalid");
		}

		if (!"AVAILABLE".equalsIgnoreCase(ride.getStatus())) {
			throw new RuntimeException("This ride is not available for booking");
		}

		// -----------------------------------------------------
		// CHECK AVAILABLE SEATS
		// -----------------------------------------------------

		if (ride.getAvailableSeats() == null || ride.getAvailableSeats() <= 0) {
			throw new RuntimeException("No seats available");
		}

		if (request.getSeatsBooked() > ride.getAvailableSeats()) {
			throw new RuntimeException("Only " + ride.getAvailableSeats() + " seat(s) are available");
		}

		// -----------------------------------------------------
		// CHECK DUPLICATE PENDING BOOKING
		// -----------------------------------------------------

		boolean pendingExists = bookingRepository.existsByRideIdAndPassengerIdAndStatus(request.getRideId(),
				request.getPassengerId(), "PENDING");

		if (pendingExists) {
			throw new RuntimeException("You already have a pending booking request for this ride");
		}

		// -----------------------------------------------------
		// CHECK DUPLICATE CONFIRMED BOOKING
		// -----------------------------------------------------

		boolean confirmedExists = bookingRepository.existsByRideIdAndPassengerIdAndStatus(request.getRideId(),
				request.getPassengerId(), "CONFIRMED");

		if (confirmedExists) {
			throw new RuntimeException("You already have a confirmed booking for this ride");
		}

		// -----------------------------------------------------
		// CALCULATE PRICE
		// -----------------------------------------------------

		if (ride.getPrice() == null || ride.getPrice() < 0) {
			throw new RuntimeException("Ride price is invalid");
		}

		double totalPrice = ride.getPrice() * request.getSeatsBooked();

		// -----------------------------------------------------
		// CREATE PENDING BOOKING
		// -----------------------------------------------------

		Booking booking = new Booking();

		booking.setRideId(request.getRideId());

		booking.setPassengerId(request.getPassengerId());

		booking.setSeatsBooked(request.getSeatsBooked());

		booking.setTotalPrice(totalPrice);

		/*
		 * IMPORTANT:
		 *
		 * Seats are NOT deducted here.
		 *
		 * They are deducted only when the driver accepts.
		 */
		booking.setStatus("PENDING");

		Booking savedBooking = bookingRepository.save(booking);

		System.out.println("Booking created successfully");

		System.out.println("Booking ID: " + savedBooking.getId());

		System.out.println("Booking status: " + savedBooking.getStatus());

		System.out.println("========================================");

		return savedBooking;
	}

	// =========================================================
	// GET BOOKING BY ID
	// =========================================================

	@Override
	public Booking getBookingById(Long id) {

		return bookingRepository.findById(id).orElseThrow(() -> new RuntimeException("Booking not found"));
	}

	// =========================================================
	// GET BOOKINGS BY PASSENGER
	// =========================================================

	@Override
	public List<Booking> getBookingsByPassenger(Long passengerId) {

		return bookingRepository.findByPassengerId(passengerId);
	}

	// =========================================================
	// GET CURRENT PASSENGER BOOKINGS
	// =========================================================

	@Override
	public List<Booking> getBookingsByCurrentPassenger() {

		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

		if (authentication == null || !authentication.isAuthenticated()) {
			throw new RuntimeException("User is not authenticated");
		}

		UserProfileResponse user = userClient.getMyProfile();

		if (user == null) {
			throw new RuntimeException("User profile not found");
		}

		if (!"PASSENGER".equalsIgnoreCase(user.getRole())) {
			throw new RuntimeException("Only passengers can view passenger bookings");
		}

		Long passengerId = user.getId();

		return bookingRepository.findByPassengerId(passengerId);
	}

	// =========================================================
	// GET BOOKINGS BY RIDE
	// =========================================================

	@Override
	public List<Booking> getBookingsByRide(Long rideId) {

		return bookingRepository.findByRideId(rideId);
	}

	// =========================================================
	// GET BOOKINGS BY DRIVER
	// =========================================================

	@Override
	public List<DriverBookingResponse> getBookingsByDriver() {

		Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

		if (authentication == null || !authentication.isAuthenticated()) {

			throw new RuntimeException("User not authenticated");
		}

		UserProfileResponse user = userClient.getMyProfile();

		if (user == null) {

			throw new RuntimeException("User profile not found");
		}

		if (!"DRIVER".equalsIgnoreCase(user.getRole())) {

			throw new RuntimeException("Only drivers can view driver bookings");
		}

		// IMPORTANT:
		// Ride.driverId stores authUserId
		Long driverId = user.getAuthUserId();

		System.out.println("DRIVER AUTH USER ID = " + driverId);

		List<Ride> driverRides = rideRepository.findByDriverId(driverId);

		if (driverRides.isEmpty()) {

			System.out.println("No rides found for driver");

			return List.of();
		}

		List<Long> rideIds = driverRides.stream().map(Ride::getId).toList();

		System.out.println("DRIVER RIDE IDS = " + rideIds);

		List<Booking> bookings = bookingRepository.findByRideIdIn(rideIds);

		System.out.println("TOTAL DRIVER BOOKINGS = " + bookings.size());

		return bookings.stream().map(booking -> {

			String passengerName = "Passenger";

			Long passengerProfileId = booking.getPassengerId();

			System.out.println("----------------------------------------");

			System.out.println("BOOKING ID = " + booking.getId());

			System.out.println("PASSENGER PROFILE ID = " + passengerProfileId);

			try {

				UserProfileResponse passenger = userClient.getUserProfileById(passengerProfileId);

				if (passenger != null) {

					System.out.println("PASSENGER PROFILE FOUND");

					System.out.println("PASSENGER ID = " + passenger.getId());

					System.out.println("PASSENGER NAME = " + passenger.getName());

					if (passenger.getName() != null && !passenger.getName().isBlank()) {

						passengerName = passenger.getName();
					}
				}

			} catch (Exception e) {

				System.out.println("PASSENGER PROFILE LOOKUP FAILED");

				System.out.println("PASSENGER PROFILE ID = " + passengerProfileId);

				System.out.println("ERROR TYPE = " + e.getClass().getName());

				System.out.println("ERROR MESSAGE = " + e.getMessage());
			}

			System.out.println("FINAL PASSENGER NAME = " + passengerName);

			System.out.println("----------------------------------------");

			return new DriverBookingResponse(booking.getId(), booking.getRideId(), booking.getPassengerId(),
					passengerName, booking.getSeatsBooked(), booking.getTotalPrice(), booking.getStatus());

		}).toList();
	}
	// =========================================================
	// ACCEPT BOOKING
	// =========================================================

	@Override
	@Transactional
	public Booking acceptBooking(Long id) {

		System.out.println("========================================");
		System.out.println("DRIVER ACCEPTING BOOKING: " + id);

		// -----------------------------------------------------
		// FIND BOOKING
		// -----------------------------------------------------

		Booking booking = bookingRepository.findById(id).orElseThrow(() -> new RuntimeException("Booking not found"));

		// -----------------------------------------------------
		// CHECK BOOKING STATUS
		// -----------------------------------------------------

		if (!"PENDING".equalsIgnoreCase(booking.getStatus())) {
			throw new RuntimeException("Only pending bookings can be accepted");
		}

		// -----------------------------------------------------
		// LOCK RIDE ROW
		// -----------------------------------------------------

		/*
		 * IMPORTANT:
		 *
		 * Use findByIdForUpdate() instead of findById().
		 *
		 * This prevents two acceptance requests from simultaneously consuming the same
		 * seats.
		 */

		Ride ride = rideRepository.findByIdForUpdate(booking.getRideId())
				.orElseThrow(() -> new RuntimeException("Ride not found"));

		System.out.println("Available seats before acceptance: " + ride.getAvailableSeats());

		// -----------------------------------------------------
		// CHECK SEATS
		// -----------------------------------------------------

		if (ride.getAvailableSeats() == null || ride.getAvailableSeats() <= 0) {
			throw new RuntimeException("No seats available for this booking");
		}

		if (booking.getSeatsBooked() == null || booking.getSeatsBooked() <= 0) {
			throw new RuntimeException("Invalid number of seats requested");
		}

		if (booking.getSeatsBooked() > ride.getAvailableSeats()) {
			throw new RuntimeException("Not enough seats available");
		}

		// -----------------------------------------------------
		// DECREASE AVAILABLE SEATS
		// -----------------------------------------------------

		int remainingSeats = ride.getAvailableSeats() - booking.getSeatsBooked();

		ride.setAvailableSeats(remainingSeats);

		// -----------------------------------------------------
		// AUTOMATIC RIDE STATUS
		// -----------------------------------------------------

		if (remainingSeats == 0) {

			ride.setStatus("FULL");

		} else {

			ride.setStatus("AVAILABLE");
		}

		// -----------------------------------------------------
		// SAVE RIDE
		// -----------------------------------------------------

		rideRepository.save(ride);

		// -----------------------------------------------------
		// CONFIRM BOOKING
		// -----------------------------------------------------

		booking.setStatus("CONFIRMED");

		Booking updatedBooking = bookingRepository.save(booking);

		System.out.println("Booking accepted successfully");

		System.out.println("Booking status: " + updatedBooking.getStatus());

		System.out.println("Seats booked: " + booking.getSeatsBooked());

		System.out.println("Ride available seats after acceptance: " + ride.getAvailableSeats());

		System.out.println("Ride status after acceptance: " + ride.getStatus());

		System.out.println("========================================");

		return updatedBooking;
	}

	// =========================================================
	// REJECT BOOKING
	// =========================================================

	@Override
	@Transactional
	public Booking rejectBooking(Long id) {

		Booking booking = bookingRepository.findById(id).orElseThrow(() -> new RuntimeException("Booking not found"));

		if (!"PENDING".equalsIgnoreCase(booking.getStatus())) {
			throw new RuntimeException("Only pending bookings can be rejected");
		}

		/*
		 * Since this booking was only PENDING, it never consumed seats.
		 */
		booking.setStatus("REJECTED");

		return bookingRepository.save(booking);
	}

	// =========================================================
	// CANCEL BOOKING
	// =========================================================

	@Override
	@Transactional
	public Booking cancelBooking(Long id) {

		Booking booking = bookingRepository.findById(id).orElseThrow(() -> new RuntimeException("Booking not found"));

		String currentStatus = booking.getStatus();

		// -----------------------------------------------------
		// ALREADY CANCELLED
		// -----------------------------------------------------

		if ("CANCELLED".equalsIgnoreCase(currentStatus)) {
			throw new RuntimeException("Booking is already cancelled");
		}

		// -----------------------------------------------------
		// REJECTED BOOKING
		// -----------------------------------------------------

		if ("REJECTED".equalsIgnoreCase(currentStatus)) {
			throw new RuntimeException("Rejected booking cannot be cancelled");
		}

		// -----------------------------------------------------
		// CONFIRMED BOOKING
		// -----------------------------------------------------

		if ("CONFIRMED".equalsIgnoreCase(currentStatus)) {

			/*
			 * Lock ride before returning seats.
			 */

			Ride ride = rideRepository.findByIdForUpdate(booking.getRideId())
					.orElseThrow(() -> new RuntimeException("Ride not found"));

			int currentSeats = ride.getAvailableSeats() == null ? 0 : ride.getAvailableSeats();

			int restoredSeats = currentSeats + booking.getSeatsBooked();

			ride.setAvailableSeats(restoredSeats);

			/*
			 * If seats become available again, make the ride AVAILABLE.
			 */

			if (restoredSeats > 0) {
				ride.setStatus("AVAILABLE");
			}

			rideRepository.save(ride);

			System.out.println("Seats returned to ride: " + booking.getSeatsBooked());
		}

		// -----------------------------------------------------
		// CANCEL
		// -----------------------------------------------------

		booking.setStatus("CANCELLED");

		Booking updatedBooking = bookingRepository.save(booking);

		System.out.println("Booking cancelled successfully");

		return updatedBooking;
	}
}