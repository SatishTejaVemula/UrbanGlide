package com.ridesharing.ride.dto;

public class DriverBookingResponse {

	private Long id;
	private Long rideId;
	private Long passengerId;
	private String passengerName;
	private Integer seatsBooked;
	private Double totalPrice;
	private String status;

	public DriverBookingResponse() {
	}

	public DriverBookingResponse(Long id, Long rideId, Long passengerId, String passengerName, Integer seatsBooked,
			Double totalPrice, String status) {
		this.id = id;
		this.rideId = rideId;
		this.passengerId = passengerId;
		this.passengerName = passengerName;
		this.seatsBooked = seatsBooked;
		this.totalPrice = totalPrice;
		this.status = status;
	}

	public Long getId() {
		return id;
	}

	public Long getRideId() {
		return rideId;
	}

	public Long getPassengerId() {
		return passengerId;
	}

	public String getPassengerName() {
		return passengerName;
	}

	public Integer getSeatsBooked() {
		return seatsBooked;
	}

	public Double getTotalPrice() {
		return totalPrice;
	}

	public String getStatus() {
		return status;
	}
}