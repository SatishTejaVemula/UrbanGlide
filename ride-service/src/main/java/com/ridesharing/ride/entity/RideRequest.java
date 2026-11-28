package com.ridesharing.ride.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "ride_requests")
public class RideRequest {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private Long passengerId;

	private Double pickupLatitude;
	private Double pickupLongitude;

	private Double destinationLatitude;
	private Double destinationLongitude;

	private Double distanceKm;

	private Double estimatedFare;

	private String status;

	private Long acceptedDriverId;

	private LocalDateTime createdAt;

	public RideRequest() {
	}

	@PrePersist
	public void prePersist() {

		if (createdAt == null) {
			createdAt = LocalDateTime.now();
		}

		if (status == null) {
			status = "SEARCHING";
		}
	}

	// ==============================
	// GETTERS
	// ==============================

	public Long getId() {
		return id;
	}

	public Long getPassengerId() {
		return passengerId;
	}

	public Double getPickupLatitude() {
		return pickupLatitude;
	}

	public Double getPickupLongitude() {
		return pickupLongitude;
	}

	public Double getDestinationLatitude() {
		return destinationLatitude;
	}

	public Double getDestinationLongitude() {
		return destinationLongitude;
	}

	public Double getDistanceKm() {
		return distanceKm;
	}

	public Double getEstimatedFare() {
		return estimatedFare;
	}

	public String getStatus() {
		return status;
	}

	public Long getAcceptedDriverId() {
		return acceptedDriverId;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	// ==============================
	// SETTERS
	// ==============================

	public void setPassengerId(Long passengerId) {
		this.passengerId = passengerId;
	}

	public void setPickupLatitude(Double pickupLatitude) {
		this.pickupLatitude = pickupLatitude;
	}

	public void setPickupLongitude(Double pickupLongitude) {
		this.pickupLongitude = pickupLongitude;
	}

	public void setDestinationLatitude(Double destinationLatitude) {
		this.destinationLatitude = destinationLatitude;
	}

	public void setDestinationLongitude(Double destinationLongitude) {
		this.destinationLongitude = destinationLongitude;
	}

	public void setDistanceKm(Double distanceKm) {
		this.distanceKm = distanceKm;
	}

	public void setEstimatedFare(Double estimatedFare) {
		this.estimatedFare = estimatedFare;
	}

	public void setStatus(String status) {
		this.status = status;
	}

	public void setAcceptedDriverId(Long acceptedDriverId) {
		this.acceptedDriverId = acceptedDriverId;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}
}