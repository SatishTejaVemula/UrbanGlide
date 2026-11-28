package com.ridesharing.payment.client;

import com.ridesharing.payment.config.FeignClientConfig;
import com.ridesharing.payment.dto.UserProfileResponse;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;

@FeignClient(name = "USER-SERVICE", configuration = FeignClientConfig.class)
public interface UserClient {

	@GetMapping("/api/users/profile")
	UserProfileResponse getMyProfile();
}