package com.ridesharing.ride.controller;

import com.ridesharing.ride.entity.Ride;
import com.ridesharing.ride.service.RideService;
import com.ridesharing.ride.client.UserClient;
import com.ridesharing.ride.dto.UserProfileResponse;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/rides")
public class RideController {

	private final RideService rideService;

	private final UserClient userClient;

	public RideController(RideService rideService, UserClient userClient) {

		this.rideService = rideService;
		this.userClient = userClient;
	}

	@GetMapping("/test")
	public String test() {
		return "Ride Service is Running!";
	}

	@PostMapping
	public Ride createRide(@RequestBody Ride ride) {

		return rideService.createRide(ride);
	}

	@GetMapping
	public List<Ride> getAllRides() {
		return rideService.getAllRides();
	}

	@GetMapping("/{id}")
	public Ride getRideById(@PathVariable Long id) {

		return rideService.getRideById(id);
	}

	@GetMapping("/driver/{driverId}")
	public List<Ride> getRidesByDriver(@PathVariable Long driverId) {

		return rideService.getRidesByDriver(driverId);
	}

	@GetMapping("/status/{status}")
	public List<Ride> getRidesByStatus(@PathVariable String status) {

		return rideService.getRidesByStatus(status);
	}

	@GetMapping("/search")
	public List<Ride> searchRides(@RequestParam String pickupLocation, @RequestParam String dropLocation) {

		return rideService.searchRides(pickupLocation, dropLocation);
	}

	@PutMapping("/{id}")
	public Ride updateRide(@PathVariable Long id, @RequestBody Ride ride) {

		return rideService.updateRide(id, ride);
	}

	@DeleteMapping("/{id}")
	public String deleteRide(@PathVariable Long id) {

		rideService.deleteRide(id);

		return "Ride deleted successfully";
	}

	@GetMapping("/driver-profile/{driverId}")
	public UserProfileResponse getDriverProfile(@PathVariable Long driverId) {

		return userClient.getUserProfile(driverId);
	}

}