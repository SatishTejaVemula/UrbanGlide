package com.ridesharing.payment.client;

import com.ridesharing.payment.config.FeignClientConfig;
import com.ridesharing.payment.dto.BookingResponse;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "RIDE-SERVICE", configuration = FeignClientConfig.class)
public interface BookingClient {

	@GetMapping("/api/bookings/{id}")
	BookingResponse getBooking(@PathVariable("id") Long id);
}