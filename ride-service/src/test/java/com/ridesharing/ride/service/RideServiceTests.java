package com.ridesharing.ride.service;

import com.ridesharing.ride.client.UserClient;
import com.ridesharing.ride.dto.BookingRequest;
import com.ridesharing.ride.dto.DriverBookingResponse;
import com.ridesharing.ride.dto.UserProfileResponse;
import com.ridesharing.ride.entity.Booking;
import com.ridesharing.ride.entity.DriverLocation;
import com.ridesharing.ride.entity.Ride;
import com.ridesharing.ride.entity.RideRequest;
import com.ridesharing.ride.repository.BookingRepository;
import com.ridesharing.ride.repository.DriverLocationRepository;
import com.ridesharing.ride.repository.RideRepository;
import com.ridesharing.ride.repository.RideRequestRepository;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RideServiceTests {

    @Mock
    private RideRepository rideRepository;

    @Mock
    private BookingRepository bookingRepository;

    @Mock
    private RideRequestRepository rideRequestRepository;

    @Mock
    private DriverLocationRepository driverLocationRepository;

    @Mock
    private UserClient userClient;

    @InjectMocks
    private RideService rideService;

    @InjectMocks
    private BookingServiceImpl bookingService;

    @InjectMocks
    private RideRequestService rideRequestService;

    @BeforeEach
    void setUp() {
        SecurityContextHolder.clearContext();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    // =========================================================
    // COMMON HELPER METHODS
    // =========================================================
    private UserProfileResponse createProfile(
            Long id, Long authUserId, String role) {

        UserProfileResponse profile = new UserProfileResponse();

        profile.setId(id);
        profile.setAuthUserId(authUserId);
        profile.setRole(role);
        profile.setName("Test User");

        return profile;
    }

    private Ride createRide() {

        return new Ride(
                10L,
                "Hyderabad",
                "Vijayawada",
                "2026-12-01",
                "10:00",
                4,
                500.0,
                "AVAILABLE"
        );
    }

    private Booking createBooking(
            Long rideId,
            Long passengerId,
            Integer seats,
            Double price,
            String status) {

        return new Booking(
                rideId,
                passengerId,
                seats,
                price,
                status
        );
    }

    private BookingRequest createBookingRequest(
            Long rideId,
            Long passengerId,
            Integer seats) {

        BookingRequest request = new BookingRequest();

        request.setRideId(rideId);
        request.setPassengerId(passengerId);
        request.setSeatsBooked(seats);

        return request;
    }

    private void authenticateUser() {

        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(
                        "testUser",
                        "password",
                        List.of()
                )
        );
    }

    private DriverLocation createDriverLocation(
            Long driverId,
            Double latitude,
            Double longitude) {

        DriverLocation location = new DriverLocation();

        location.setDriverId(driverId);
        location.setLatitude(latitude);
        location.setLongitude(longitude);
        location.setOnline(true);
        location.setAvailable(true);

        return location;
    }

    private RideRequest createRideRequest(String status) {

        RideRequest request = new RideRequest();

        request.setPassengerId(1L);
        request.setStatus(status);

        return request;
    }

    // =========================================================
    // RIDE SERVICE TESTS
    // =========================================================
    @Test
    void testCreateRideSuccessfully() {

        Ride ride = createRide();

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "DRIVER"));

        when(rideRepository.save(any(Ride.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Ride result = rideService.createRide(ride);

        assertNotNull(result);
        assertEquals(10L, result.getDriverId());
        assertEquals("AVAILABLE", result.getStatus());

        verify(rideRepository).save(ride);
    }

    @Test
    void testCreateRideWithNullProfile() {

        when(userClient.getMyProfile()).thenReturn(null);

        ResponseStatusException exception
                = assertThrows(ResponseStatusException.class,
                        () -> rideService.createRide(createRide()));

        assertEquals(HttpStatus.UNAUTHORIZED, exception.getStatusCode());

        verify(rideRepository, never()).save(any());
    }

    @Test
    void testCreateRideByPassenger() {

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "PASSENGER"));

        ResponseStatusException exception
                = assertThrows(ResponseStatusException.class,
                        () -> rideService.createRide(createRide()));

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
    }

    @Test
    void testCreateRideWithNullDriverId() {

        Ride ride = createRide();
        ride.setDriverId(null);

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "DRIVER"));

        ResponseStatusException exception
                = assertThrows(ResponseStatusException.class,
                        () -> rideService.createRide(ride));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
    }

    @Test
    void testCreateRideForAnotherDriver() {

        Ride ride = createRide();
        ride.setDriverId(20L);

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "DRIVER"));

        ResponseStatusException exception
                = assertThrows(ResponseStatusException.class,
                        () -> rideService.createRide(ride));

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
    }

    @Test
    void testCreateRideWithInvalidSeats() {

        Ride ride = createRide();
        ride.setAvailableSeats(0);

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "DRIVER"));

        ResponseStatusException exception
                = assertThrows(ResponseStatusException.class,
                        () -> rideService.createRide(ride));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
    }

    @Test
    void testCreateRideWithNullSeats() {

        Ride ride = createRide();
        ride.setAvailableSeats(null);

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "DRIVER"));

        assertThrows(ResponseStatusException.class,
                () -> rideService.createRide(ride));
    }

    @Test
    void testCreateRideWithInvalidPrice() {

        Ride ride = createRide();
        ride.setPrice(0.0);

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "DRIVER"));

        assertThrows(ResponseStatusException.class,
                () -> rideService.createRide(ride));
    }

    @Test
    void testCreateRideWithNullPrice() {

        Ride ride = createRide();
        ride.setPrice(null);

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "DRIVER"));

        assertThrows(ResponseStatusException.class,
                () -> rideService.createRide(ride));
    }

    @Test
    void testCreateRideDefaultsStatusToAvailable() {

        Ride ride = createRide();
        ride.setStatus(null);

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "DRIVER"));

        when(rideRepository.save(any(Ride.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Ride result = rideService.createRide(ride);

        assertEquals("AVAILABLE", result.getStatus());
    }

    @Test
    void testGetAllRides() {

        List<Ride> rides = List.of(createRide());

        when(rideRepository.findAll()).thenReturn(rides);

        List<Ride> result = rideService.getAllRides();

        assertEquals(1, result.size());
        verify(rideRepository).findAll();
    }

    @Test
    void testGetRideByIdSuccessfully() {

        Ride ride = createRide();

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(ride));

        Ride result = rideService.getRideById(1L);

        assertNotNull(result);
        assertEquals("Hyderabad", result.getPickupLocation());
    }

    @Test
    void testGetRideByIdNotFound() {

        when(rideRepository.findById(1L))
                .thenReturn(Optional.empty());

        ResponseStatusException exception
                = assertThrows(ResponseStatusException.class,
                        () -> rideService.getRideById(1L));

        assertEquals(HttpStatus.NOT_FOUND, exception.getStatusCode());
    }

    @Test
    void testGetRidesByDriver() {

        when(rideRepository.findByDriverId(10L))
                .thenReturn(List.of(createRide()));

        List<Ride> result = rideService.getRidesByDriver(10L);

        assertEquals(1, result.size());
    }

    @Test
    void testGetRidesByStatus() {

        when(rideRepository.findByStatus("AVAILABLE"))
                .thenReturn(List.of(createRide()));

        List<Ride> result = rideService.getRidesByStatus("AVAILABLE");

        assertEquals(1, result.size());
    }

    @Test
    void testSearchRides() {

        when(rideRepository.findByPickupLocationAndDropLocation(
                "Hyderabad", "Vijayawada"))
                .thenReturn(List.of(createRide()));

        List<Ride> result
                = rideService.searchRides("Hyderabad", "Vijayawada");

        assertEquals(1, result.size());
    }

    @Test
    void testUpdateRideSuccessfully() {

        Ride existing = createRide();

        Ride updated = createRide();
        updated.setPickupLocation("Guntur");
        updated.setDropLocation("Chennai");
        updated.setRideDate("2026-12-05");
        updated.setRideTime("12:00");
        updated.setPrice(700.0);
        updated.setAvailableSeats(1);

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(existing));

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "DRIVER"));

        when(rideRepository.save(any(Ride.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Ride result = rideService.updateRide(1L, updated);

        assertEquals("Guntur", result.getPickupLocation());
        assertEquals("Chennai", result.getDropLocation());
        assertEquals(700.0, result.getPrice());
        assertEquals(4, result.getAvailableSeats());
    }

    @Test
    void testUpdateRideWithMissingProfile() {

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(createRide()));

        when(userClient.getMyProfile()).thenReturn(null);

        ResponseStatusException exception
                = assertThrows(ResponseStatusException.class,
                        () -> rideService.updateRide(1L, createRide()));

        assertEquals(HttpStatus.UNAUTHORIZED, exception.getStatusCode());
    }

    @Test
    void testUpdateRideByPassenger() {

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(createRide()));

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "PASSENGER"));

        ResponseStatusException exception
                = assertThrows(ResponseStatusException.class,
                        () -> rideService.updateRide(1L, createRide()));

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
    }

    @Test
    void testUpdateAnotherDriversRide() {

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(createRide()));

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 20L, "DRIVER"));

        ResponseStatusException exception
                = assertThrows(ResponseStatusException.class,
                        () -> rideService.updateRide(1L, createRide()));

        assertEquals(HttpStatus.FORBIDDEN, exception.getStatusCode());
    }

    @Test
    void testUpdateRideWithZeroSeatsSetsFullStatus() {

        Ride existing = createRide();
        existing.setAvailableSeats(0);

        Ride updated = createRide();
        updated.setStatus("AVAILABLE");

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(existing));

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "DRIVER"));

        when(rideRepository.save(any(Ride.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Ride result = rideService.updateRide(1L, updated);

        assertEquals("FULL", result.getStatus());
    }

    @Test
    void testUpdateRideWithNullAvailableSeats() {

        Ride existing = createRide();
        existing.setAvailableSeats(null);

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(existing));

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "DRIVER"));

        ResponseStatusException exception
                = assertThrows(ResponseStatusException.class,
                        () -> rideService.updateRide(1L, createRide()));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());
    }

    @Test
    void testDeleteRideSuccessfully() {

        Ride ride = createRide();

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(ride));

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "DRIVER"));

        assertDoesNotThrow(() -> rideService.deleteRide(1L));

        verify(rideRepository).delete(ride);
    }

    @Test
    void testDeleteRideByPassenger() {

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(createRide()));

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "PASSENGER"));

        assertThrows(ResponseStatusException.class,
                () -> rideService.deleteRide(1L));

        verify(rideRepository, never()).delete(any(Ride.class));
    }

    @Test
    void testDeleteAnotherDriversRide() {

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(createRide()));

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 20L, "DRIVER"));

        assertThrows(ResponseStatusException.class,
                () -> rideService.deleteRide(1L));

        verify(rideRepository, never()).delete(any(Ride.class));
    }

    // =========================================================
    // BOOKING SERVICE TESTS
    // =========================================================
    @Test
    void testCreateBookingSuccessfully() {

        BookingRequest request
                = createBookingRequest(1L, 2L, 2);

        Ride ride = createRide();

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(ride));

        when(bookingRepository
                .existsByRideIdAndPassengerIdAndStatus(
                        1L, 2L, "PENDING"))
                .thenReturn(false);

        when(bookingRepository
                .existsByRideIdAndPassengerIdAndStatus(
                        1L, 2L, "CONFIRMED"))
                .thenReturn(false);

        when(bookingRepository.save(any(Booking.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Booking result = bookingService.createBooking(request);

        assertEquals(1L, result.getRideId());
        assertEquals(2L, result.getPassengerId());
        assertEquals(2, result.getSeatsBooked());
        assertEquals(1000.0, result.getTotalPrice());
        assertEquals("PENDING", result.getStatus());

        // Creating a pending booking must not deduct seats.
        assertEquals(4, ride.getAvailableSeats());
    }

    @Test
    void testCreateBookingWithNullRequest() {

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.createBooking(null));

        assertEquals("Booking request is required", exception.getMessage());
    }

    @Test
    void testCreateBookingWithNullRideId() {

        BookingRequest request
                = createBookingRequest(null, 2L, 1);

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.createBooking(request));

        assertEquals("Ride ID is required", exception.getMessage());
    }

    @Test
    void testCreateBookingWithNullPassengerId() {

        BookingRequest request
                = createBookingRequest(1L, null, 1);

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.createBooking(request));

        assertEquals("Passenger ID is required", exception.getMessage());
    }

    @Test
    void testCreateBookingWithNullSeats() {

        BookingRequest request
                = createBookingRequest(1L, 2L, null);

        assertThrows(RuntimeException.class,
                () -> bookingService.createBooking(request));
    }

    @Test
    void testCreateBookingWithZeroSeats() {

        BookingRequest request
                = createBookingRequest(1L, 2L, 0);

        assertThrows(RuntimeException.class,
                () -> bookingService.createBooking(request));
    }

    @Test
    void testCreateBookingWhenRideDoesNotExist() {

        when(rideRepository.findById(1L))
                .thenReturn(Optional.empty());

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.createBooking(
                                createBookingRequest(1L, 2L, 1)));

        assertEquals("Ride not found", exception.getMessage());
    }

    @Test
    void testCreateBookingWhenRideStatusIsNull() {

        Ride ride = createRide();
        ride.setStatus(null);

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(ride));

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.createBooking(
                                createBookingRequest(1L, 2L, 1)));

        assertEquals("Ride status is invalid", exception.getMessage());
    }

    @Test
    void testCreateBookingWhenRideIsNotAvailable() {

        Ride ride = createRide();
        ride.setStatus("FULL");

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(ride));

        assertThrows(RuntimeException.class,
                () -> bookingService.createBooking(
                        createBookingRequest(1L, 2L, 1)));
    }

    @Test
    void testCreateBookingWhenNoSeatsAreAvailable() {

        Ride ride = createRide();
        ride.setAvailableSeats(0);

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(ride));

        assertThrows(RuntimeException.class,
                () -> bookingService.createBooking(
                        createBookingRequest(1L, 2L, 1)));
    }

    @Test
    void testCreateBookingWhenRequestedSeatsExceedAvailability() {

        Ride ride = createRide();
        ride.setAvailableSeats(2);

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(ride));

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.createBooking(
                                createBookingRequest(1L, 2L, 3)));

        assertTrue(exception.getMessage().contains("Only 2"));
    }

    @Test
    void testCreateBookingWhenPendingBookingAlreadyExists() {

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(createRide()));

        when(bookingRepository
                .existsByRideIdAndPassengerIdAndStatus(
                        1L, 2L, "PENDING"))
                .thenReturn(true);

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.createBooking(
                                createBookingRequest(1L, 2L, 1)));

        assertTrue(exception.getMessage().contains("pending booking"));
    }

    @Test
    void testCreateBookingWhenConfirmedBookingAlreadyExists() {

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(createRide()));

        when(bookingRepository
                .existsByRideIdAndPassengerIdAndStatus(
                        1L, 2L, "PENDING"))
                .thenReturn(false);

        when(bookingRepository
                .existsByRideIdAndPassengerIdAndStatus(
                        1L, 2L, "CONFIRMED"))
                .thenReturn(true);

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.createBooking(
                                createBookingRequest(1L, 2L, 1)));

        assertTrue(exception.getMessage().contains("confirmed booking"));
    }

    @Test
    void testCreateBookingWithNullRidePrice() {

        Ride ride = createRide();
        ride.setPrice(null);

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(ride));

        when(bookingRepository
                .existsByRideIdAndPassengerIdAndStatus(
                        1L, 2L, "PENDING"))
                .thenReturn(false);

        when(bookingRepository
                .existsByRideIdAndPassengerIdAndStatus(
                        1L, 2L, "CONFIRMED"))
                .thenReturn(false);

        assertThrows(RuntimeException.class,
                () -> bookingService.createBooking(
                        createBookingRequest(1L, 2L, 1)));
    }

    @Test
    void testCreateBookingWithNegativeRidePrice() {

        Ride ride = createRide();
        ride.setPrice(-100.0);

        when(rideRepository.findById(1L))
                .thenReturn(Optional.of(ride));

        when(bookingRepository
                .existsByRideIdAndPassengerIdAndStatus(
                        1L, 2L, "PENDING"))
                .thenReturn(false);

        when(bookingRepository
                .existsByRideIdAndPassengerIdAndStatus(
                        1L, 2L, "CONFIRMED"))
                .thenReturn(false);

        assertThrows(RuntimeException.class,
                () -> bookingService.createBooking(
                        createBookingRequest(1L, 2L, 1)));
    }

    @Test
    void testGetBookingByIdSuccessfully() {

        Booking booking = createBooking(1L, 2L, 1, 500.0, "PENDING");

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        Booking result = bookingService.getBookingById(1L);

        assertNotNull(result);
        assertEquals("PENDING", result.getStatus());
    }

    @Test
    void testGetBookingByIdNotFound() {

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.empty());

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.getBookingById(1L));

        assertEquals("Booking not found", exception.getMessage());
    }

    @Test
    void testGetBookingsByPassenger() {

        when(bookingRepository.findByPassengerId(2L))
                .thenReturn(List.of(
                        createBooking(1L, 2L, 1, 500.0, "PENDING")));

        List<Booking> result
                = bookingService.getBookingsByPassenger(2L);

        assertEquals(1, result.size());
    }

    @Test
    void testGetBookingsByRide() {

        when(bookingRepository.findByRideId(1L))
                .thenReturn(List.of(
                        createBooking(1L, 2L, 1, 500.0, "PENDING")));

        List<Booking> result = bookingService.getBookingsByRide(1L);

        assertEquals(1, result.size());
    }

    @Test
    void testGetCurrentPassengerBookingsWithoutAuthentication() {

        SecurityContextHolder.clearContext();

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.getBookingsByCurrentPassenger());

        assertEquals("User is not authenticated", exception.getMessage());
    }

    @Test
    void testGetCurrentPassengerBookingsWithNullProfile() {

        authenticateUser();

        when(userClient.getMyProfile()).thenReturn(null);

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.getBookingsByCurrentPassenger());

        assertEquals("User profile not found", exception.getMessage());
    }

    @Test
    void testGetCurrentPassengerBookingsWithWrongRole() {

        authenticateUser();

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "DRIVER"));

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.getBookingsByCurrentPassenger());

        assertTrue(exception.getMessage().contains("Only passengers"));
    }

    @Test
    void testGetCurrentPassengerBookingsSuccessfully() {

        authenticateUser();

        when(userClient.getMyProfile())
                .thenReturn(createProfile(5L, 10L, "PASSENGER"));

        when(bookingRepository.findByPassengerId(5L))
                .thenReturn(List.of(
                        createBooking(1L, 5L, 1, 500.0, "PENDING")));

        List<Booking> result
                = bookingService.getBookingsByCurrentPassenger();

        assertEquals(1, result.size());

        verify(bookingRepository).findByPassengerId(5L);
    }

    @Test
    void testGetDriverBookingsWithoutAuthentication() {

        SecurityContextHolder.clearContext();

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.getBookingsByDriver());

        assertEquals("User not authenticated", exception.getMessage());
    }

    @Test
    void testGetDriverBookingsWithNullProfile() {

        authenticateUser();

        when(userClient.getMyProfile()).thenReturn(null);

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.getBookingsByDriver());

        assertEquals("User profile not found", exception.getMessage());
    }

    @Test
    void testGetDriverBookingsWithWrongRole() {

        authenticateUser();

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "PASSENGER"));

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.getBookingsByDriver());

        assertTrue(exception.getMessage().contains("Only drivers"));
    }

    @Test
    void testGetDriverBookingsWhenDriverHasNoRides() {

        authenticateUser();

        when(userClient.getMyProfile())
                .thenReturn(createProfile(1L, 10L, "DRIVER"));

        when(rideRepository.findByDriverId(10L))
                .thenReturn(List.of());

        List<DriverBookingResponse> result
                = bookingService.getBookingsByDriver();

        assertTrue(result.isEmpty());

        verify(bookingRepository, never()).findByRideIdIn(anyList());
    }

    @Test
    void testGetDriverBookingsSuccessfully() {

        authenticateUser();

        UserProfileResponse driver
                = createProfile(1L, 10L, "DRIVER");

        Ride ride = createRide();
        ReflectionTestUtils.setField(ride, "id", 100L);

        Booking booking
                = createBooking(100L, 5L, 2, 1000.0, "CONFIRMED");

        ReflectionTestUtils.setField(booking, "id", 200L);

        when(userClient.getMyProfile()).thenReturn(driver);

        when(rideRepository.findByDriverId(10L))
                .thenReturn(List.of(ride));

        when(bookingRepository.findByRideIdIn(List.of(100L)))
                .thenReturn(List.of(booking));

        when(userClient.getUserProfileById(5L))
                .thenReturn(createProfile(5L, 50L, "PASSENGER"));

        UserProfileResponse passenger
                = createProfile(5L, 50L, "PASSENGER");
        passenger.setName("Rahul");

        when(userClient.getUserProfileById(5L))
                .thenReturn(passenger);

        List<DriverBookingResponse> result
                = bookingService.getBookingsByDriver();

        assertEquals(1, result.size());
        assertEquals(200L, result.get(0).getId());
        assertEquals(100L, result.get(0).getRideId());
        assertEquals(5L, result.get(0).getPassengerId());
        assertEquals("Rahul", result.get(0).getPassengerName());
        assertEquals(2, result.get(0).getSeatsBooked());
    }

    @Test
    void testAcceptBookingSuccessfully() {

        Booking booking
                = createBooking(1L, 2L, 2, 1000.0, "PENDING");

        Ride ride = createRide();
        ride.setAvailableSeats(4);

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        when(rideRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(ride));

        when(rideRepository.save(any(Ride.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(bookingRepository.save(any(Booking.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Booking result = bookingService.acceptBooking(1L);

        assertEquals("CONFIRMED", result.getStatus());
        assertEquals(2, ride.getAvailableSeats());
        assertEquals("AVAILABLE", ride.getStatus());
    }

    @Test
    void testAcceptBookingMakesRideFull() {

        Booking booking
                = createBooking(1L, 2L, 4, 2000.0, "PENDING");

        Ride ride = createRide();
        ride.setAvailableSeats(4);

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        when(rideRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(ride));

        when(rideRepository.save(any(Ride.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(bookingRepository.save(any(Booking.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        bookingService.acceptBooking(1L);

        assertEquals(0, ride.getAvailableSeats());
        assertEquals("FULL", ride.getStatus());
    }

    @Test
    void testAcceptBookingNotFound() {

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.empty());

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.acceptBooking(1L));

        assertEquals("Booking not found", exception.getMessage());
    }

    @Test
    void testAcceptBookingWhenAlreadyConfirmed() {

        Booking booking
                = createBooking(1L, 2L, 1, 500.0, "CONFIRMED");

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.acceptBooking(1L));

        assertTrue(exception.getMessage().contains("Only pending"));

        verify(rideRepository, never()).findByIdForUpdate(anyLong());
    }

    @Test
    void testAcceptBookingWhenRideNotFound() {

        Booking booking
                = createBooking(1L, 2L, 1, 500.0, "PENDING");

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        when(rideRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.empty());

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.acceptBooking(1L));

        assertEquals("Ride not found", exception.getMessage());
    }

    @Test
    void testAcceptBookingWhenNoSeatsAvailable() {

        Booking booking
                = createBooking(1L, 2L, 1, 500.0, "PENDING");

        Ride ride = createRide();
        ride.setAvailableSeats(0);

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        when(rideRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(ride));

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.acceptBooking(1L));

        assertEquals("No seats available for this booking",
                exception.getMessage());
    }

    @Test
    void testAcceptBookingWithInvalidSeatCount() {

        Booking booking
                = createBooking(1L, 2L, 0, 500.0, "PENDING");

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        when(rideRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(createRide()));

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.acceptBooking(1L));

        assertEquals("Invalid number of seats requested",
                exception.getMessage());
    }

    @Test
    void testAcceptBookingWhenRequestedSeatsExceedAvailability() {

        Booking booking
                = createBooking(1L, 2L, 5, 2500.0, "PENDING");

        Ride ride = createRide();
        ride.setAvailableSeats(4);

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        when(rideRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(ride));

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.acceptBooking(1L));

        assertEquals("Not enough seats available",
                exception.getMessage());
    }

    @Test
    void testRejectBookingSuccessfully() {

        Booking booking
                = createBooking(1L, 2L, 1, 500.0, "PENDING");

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        when(bookingRepository.save(any(Booking.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Booking result = bookingService.rejectBooking(1L);

        assertEquals("REJECTED", result.getStatus());
    }

    @Test
    void testRejectBookingWhenNotPending() {

        Booking booking
                = createBooking(1L, 2L, 1, 500.0, "CONFIRMED");

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.rejectBooking(1L));

        assertTrue(exception.getMessage().contains("Only pending"));
    }

    @Test
    void testCancelPendingBookingSuccessfully() {

        Booking booking
                = createBooking(1L, 2L, 1, 500.0, "PENDING");

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        when(bookingRepository.save(any(Booking.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Booking result = bookingService.cancelBooking(1L);

        assertEquals("CANCELLED", result.getStatus());

        // Pending booking did not consume seats.
        verify(rideRepository, never()).findByIdForUpdate(anyLong());
    }

    @Test
    void testCancelConfirmedBookingRestoresSeats() {

        Booking booking
                = createBooking(1L, 2L, 2, 1000.0, "CONFIRMED");

        Ride ride = createRide();
        ride.setAvailableSeats(2);
        ride.setStatus("FULL");

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        when(rideRepository.findByIdForUpdate(1L))
                .thenReturn(Optional.of(ride));

        when(rideRepository.save(any(Ride.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(bookingRepository.save(any(Booking.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Booking result = bookingService.cancelBooking(1L);

        assertEquals("CANCELLED", result.getStatus());
        assertEquals(4, ride.getAvailableSeats());
        assertEquals("AVAILABLE", ride.getStatus());
    }

    @Test
    void testCancelAlreadyCancelledBooking() {

        Booking booking
                = createBooking(1L, 2L, 1, 500.0, "CANCELLED");

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.cancelBooking(1L));

        assertEquals("Booking is already cancelled",
                exception.getMessage());
    }

    @Test
    void testCancelRejectedBooking() {

        Booking booking
                = createBooking(1L, 2L, 1, 500.0, "REJECTED");

        when(bookingRepository.findById(1L))
                .thenReturn(Optional.of(booking));

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> bookingService.cancelBooking(1L));

        assertEquals("Rejected booking cannot be cancelled",
                exception.getMessage());
    }

    // =========================================================
    // RIDE REQUEST SERVICE TESTS
    // =========================================================
    @Test
    void testCreateRideRequestSuccessfully() {

        RideRequest request = new RideRequest();

        when(rideRequestRepository.save(any(RideRequest.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        RideRequest result
                = rideRequestService.createRequest(5L, request);

        assertEquals(5L, result.getPassengerId());
        assertEquals("SEARCHING", result.getStatus());
        assertNull(result.getAcceptedDriverId());
        assertNotNull(result.getCreatedAt());
    }

    @Test
    void testCreateRideRequestPreservesExistingCreatedAt() {

        RideRequest request = new RideRequest();

        LocalDateTime previousTime
                = LocalDateTime.of(2026, 1, 1, 10, 0);

        request.setCreatedAt(previousTime);

        when(rideRequestRepository.save(any(RideRequest.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        RideRequest result
                = rideRequestService.createRequest(5L, request);

        assertEquals(previousTime, result.getCreatedAt());
    }

    @Test
    void testUpdateDriverLocationSuccessfully() {

        when(driverLocationRepository.findById(10L))
                .thenReturn(Optional.empty());

        when(driverLocationRepository.save(any(DriverLocation.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        assertDoesNotThrow(()
                -> rideRequestService.updateDriverLocation(
                        10L,
                        17.3850,
                        78.4867,
                        true,
                        true
                ));

        verify(driverLocationRepository).save(argThat(location
                -> location.getDriverId().equals(10L)
                && location.getLatitude().equals(17.3850)
                && location.getLongitude().equals(78.4867)
                && location.getOnline()
                && location.getAvailable()
                && location.getUpdatedAt() != null
        ));
    }

    @Test
    void testUpdateExistingDriverLocation() {

        DriverLocation location
                = createDriverLocation(10L, 17.0, 78.0);

        when(driverLocationRepository.findById(10L))
                .thenReturn(Optional.of(location));

        when(driverLocationRepository.save(any(DriverLocation.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        rideRequestService.updateDriverLocation(
                10L, 18.0, 79.0, false, false);

        assertEquals(18.0, location.getLatitude());
        assertEquals(79.0, location.getLongitude());
        assertFalse(location.getOnline());
        assertFalse(location.getAvailable());
        assertNotNull(location.getUpdatedAt());
    }

    @Test
    void testGetSearchingRequests() {

        when(rideRequestRepository.findByStatus("SEARCHING"))
                .thenReturn(List.of(createRideRequest("SEARCHING")));

        List<RideRequest> result
                = rideRequestService.getSearchingRequests();

        assertEquals(1, result.size());

        verify(rideRequestRepository).findByStatus("SEARCHING");
    }

    @Test
    void testFindNearbyDriversSuccessfully() {

        DriverLocation nearby
                = createDriverLocation(1L, 17.3860, 78.4867);

        DriverLocation farther
                = createDriverLocation(2L, 17.4000, 78.4867);

        when(driverLocationRepository.findByOnlineTrueAndAvailableTrue())
                .thenReturn(List.of(farther, nearby));

        List<DriverLocation> result
                = rideRequestService.findNearbyDrivers(17.3850, 78.4867);

        assertEquals(2, result.size());

        // Nearest driver should be first.
        assertEquals(1L, result.get(0).getDriverId());
        assertEquals(2L, result.get(1).getDriverId());
    }

    @Test
    void testFindNearbyDriversExcludesDriversBeyondFiveKm() {

        DriverLocation farAway
                = createDriverLocation(1L, 18.0, 78.0);

        when(driverLocationRepository.findByOnlineTrueAndAvailableTrue())
                .thenReturn(List.of(farAway));

        List<DriverLocation> result
                = rideRequestService.findNearbyDrivers(17.3850, 78.4867);

        assertTrue(result.isEmpty());
    }

    @Test
    void testFindNearbyDriversExcludesNullCoordinates() {

        DriverLocation location
                = createDriverLocation(1L, null, 78.4867);

        when(driverLocationRepository.findByOnlineTrueAndAvailableTrue())
                .thenReturn(List.of(location));

        List<DriverLocation> result
                = rideRequestService.findNearbyDrivers(17.3850, 78.4867);

        assertTrue(result.isEmpty());
    }

    @Test
    void testFindNearbyDriversWithEmptyList() {

        when(driverLocationRepository.findByOnlineTrueAndAvailableTrue())
                .thenReturn(List.of());

        List<DriverLocation> result
                = rideRequestService.findNearbyDrivers(17.3850, 78.4867);

        assertTrue(result.isEmpty());
    }

    @Test
    void testAcceptRideRequestSuccessfully() {

        RideRequest request
                = createRideRequest("SEARCHING");

        when(rideRequestRepository.findById(1L))
                .thenReturn(Optional.of(request));

        when(rideRequestRepository.save(any(RideRequest.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        RideRequest result
                = rideRequestService.acceptRequest(1L, 10L);

        assertEquals(10L, result.getAcceptedDriverId());
        assertEquals("DRIVER_ACCEPTED", result.getStatus());
    }

    @Test
    void testAcceptRideRequestNotFound() {

        when(rideRequestRepository.findById(1L))
                .thenReturn(Optional.empty());

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> rideRequestService.acceptRequest(1L, 10L));

        assertEquals("Ride request not found", exception.getMessage());
    }

    @Test
    void testAcceptAlreadyAcceptedRideRequest() {

        RideRequest request
                = createRideRequest("DRIVER_ACCEPTED");

        when(rideRequestRepository.findById(1L))
                .thenReturn(Optional.of(request));

        RuntimeException exception
                = assertThrows(RuntimeException.class,
                        () -> rideRequestService.acceptRequest(1L, 10L));

        assertEquals("Ride already accepted", exception.getMessage());

        verify(rideRequestRepository, never()).save(any());
    }
}
