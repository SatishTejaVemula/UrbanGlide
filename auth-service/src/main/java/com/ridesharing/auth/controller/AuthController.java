package com.ridesharing.auth.controller;

import com.ridesharing.auth.dto.LoginRequest;
import com.ridesharing.auth.dto.LoginResponse;
import com.ridesharing.auth.dto.RegisterRequest;
import com.ridesharing.auth.entity.AuthUser;
import com.ridesharing.auth.service.AuthService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

	private final AuthService authService;

	public AuthController(AuthService authService) {
		this.authService = authService;
	}

	@GetMapping("/test")
	public String test() {
		return "Auth Service is Running!";
	}

	@PostMapping("/register")
	public ResponseEntity<?> register(@RequestBody RegisterRequest request) {

		try {

			AuthUser user = authService.register(request);

			return ResponseEntity.ok(user);

		} catch (RuntimeException e) {

			return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(java.util.Map.of("error", e.getMessage()));
		}
	}

	@PostMapping("/login")
	public ResponseEntity<?> login(@RequestBody LoginRequest request) {

		try {

			LoginResponse response = authService.login(request);

			return ResponseEntity.ok(response);

		} catch (RuntimeException e) {

			return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
					.body(java.util.Map.of("error", "Invalid email or password"));
		}
	}

	@GetMapping("/me")
	public String me(org.springframework.security.core.Authentication authentication) {

		return "Authenticated user: " + authentication.getName();
	}

	@GetMapping("/user")
	public String getUserByEmail(@RequestParam String email) {

		return "User found: " + email;
	}
}