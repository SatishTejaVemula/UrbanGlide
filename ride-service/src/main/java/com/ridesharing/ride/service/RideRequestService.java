package com.ridesharing.ride.service;

import com.ridesharing.ride.entity.DriverLocation;
import com.ridesharing.ride.entity.RideRequest;
import com.ridesharing.ride.repository.DriverLocationRepository;
import com.ridesharing.ride.repository.RideRequestRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@Service
public class RideRequestService {

	private final RideRequestRepository requestRepository;
	private final DriverLocationRepository locationRepository;

	public RideRequestService(RideRequestRepository requestRepository, DriverLocationRepository locationRepository) {

		this.requestRepository = requestRepository;
		this.locationRepository = locationRepository;
	}
	
	// CREATE INSTANT RIDE REQUEST
	public RideRequest createRequest(Long passengerId, RideRequest request) {

		request.setPassengerId(passengerId);

		request.setStatus("SEARCHING");

		request.setAcceptedDriverId(null);

		if (request.getCreatedAt() == null) {
			request.setCreatedAt(LocalDateTime.now());
		}

		return requestRepository.save(request);
	}

	// UPDATE DRIVER LOCATION
	public void updateDriverLocation(Long driverId, Double latitude, Double longitude, Boolean online,
			Boolean available) {

		DriverLocation location = locationRepository.findById(driverId).orElseGet(DriverLocation::new);

		location.setDriverId(driverId);
		location.setLatitude(latitude);
		location.setLongitude(longitude);
		location.setOnline(online);
		location.setAvailable(available);
		location.setUpdatedAt(LocalDateTime.now());

		locationRepository.save(location);
	}

	// GET SEARCHING REQUESTS
	public List<RideRequest> getSearchingRequests() {

		return requestRepository.findByStatus("SEARCHING");
	}

	// FIND NEARBY DRIVERS
	public List<DriverLocation> findNearbyDrivers(double latitude, double longitude) {

		return locationRepository.findByOnlineTrueAndAvailableTrue().stream().filter(driver -> {

			if (driver.getLatitude() == null || driver.getLongitude() == null) {

				return false;
			}

			double distance = calculateDistance(latitude, longitude, driver.getLatitude(), driver.getLongitude());

			return distance <= 5.0;
		}).sorted(Comparator.comparingDouble(
				driver -> calculateDistance(latitude, longitude, driver.getLatitude(), driver.getLongitude())))
				.toList();
	}

	// ACCEPT REQUEST
	@Transactional
	public RideRequest acceptRequest(Long requestId, Long driverId) {

		RideRequest request = requestRepository.findById(requestId)
				.orElseThrow(() -> new RuntimeException("Ride request not found"));


		if (!"SEARCHING".equalsIgnoreCase(request.getStatus())) {

			throw new RuntimeException("Ride already accepted");
		}

		request.setAcceptedDriverId(driverId);

		request.setStatus("DRIVER_ACCEPTED");

		return requestRepository.save(request);
	}

	// HAVERSINE DISTANCE

	private double calculateDistance(double lat1, double lon1, double lat2, double lon2) {

		final int R = 6371;

		double dLat = Math.toRadians(lat2 - lat1);

		double dLon = Math.toRadians(lon2 - lon1);

		double a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(Math.toRadians(lat1))
				* Math.cos(Math.toRadians(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

		double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

		return R * c;
	}
}