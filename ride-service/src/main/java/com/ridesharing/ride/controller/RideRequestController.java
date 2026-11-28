package com.ridesharing.ride.controller;

import com.ridesharing.ride.entity.RideRequest;
import com.ridesharing.ride.service.RideRequestService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ride-requests")
public class RideRequestController {

	private final RideRequestService service;

	public RideRequestController(RideRequestService service) {

		this.service = service;
	}
	
	// CREATE RIDE REQUEST
	@PostMapping
	public ResponseEntity<RideRequest> createRequest(@RequestBody RideRequest request,
			@RequestParam(required = false) Long passengerId) {

		if (passengerId == null) {
			passengerId = 1L;
		}

		RideRequest saved = service.createRequest(passengerId, request);

		return ResponseEntity.ok(saved);
	}

	// DRIVER LOCATION
	@PutMapping("/driver-location")
	public ResponseEntity<String> updateDriverLocation(

			@RequestParam Long driverId,

			@RequestParam Double latitude,

			@RequestParam Double longitude,

			@RequestParam(defaultValue = "true") Boolean online,

			@RequestParam(defaultValue = "true") Boolean available) {

		service.updateDriverLocation(driverId, latitude, longitude, online, available);

		return ResponseEntity.ok("Location updated");
	}

	// SEARCHING REQUESTS
	@GetMapping("/searching")
	public ResponseEntity<List<RideRequest>> getSearchingRequests() {

		return ResponseEntity.ok(service.getSearchingRequests());
	}

	// NEARBY DRIVERS
	@GetMapping("/nearby")
	public ResponseEntity<?> nearbyDrivers(

			@RequestParam Double latitude,

			@RequestParam Double longitude) {

		return ResponseEntity.ok(service.findNearbyDrivers(latitude, longitude));
	}

	// ACCEPT REQUEST
	@PostMapping("/{id}/accept")
	public ResponseEntity<RideRequest> accept(

			@PathVariable Long id,

			@RequestParam Long driverId) {

		return ResponseEntity.ok(service.acceptRequest(id, driverId));
	}
}