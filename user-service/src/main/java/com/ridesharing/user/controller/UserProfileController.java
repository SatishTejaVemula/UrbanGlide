package com.ridesharing.user.controller;

import com.ridesharing.user.dto.UserProfileRequest;
import com.ridesharing.user.entity.UserProfile;
import com.ridesharing.user.service.UserProfileService;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/users")
public class UserProfileController {

	private final UserProfileService userProfileService;

	@Value("${app.uploads.directory:uploads/profile-images}")
	private String uploadDirectory = "uploads/profile-images";

	public UserProfileController(UserProfileService userProfileService) {
		this.userProfileService = userProfileService;
	}

	@GetMapping("/test")
	public String test() {
		return "User Service is Running!";
	}

	@PostMapping(value = "/profile", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public UserProfile createProfile(@RequestParam Long authUserId, @RequestParam String name,
			@RequestParam String email, @RequestParam(required = false) String phone, @RequestParam String role,
			@RequestParam(required = false) MultipartFile profileImage) {

		return userProfileService.createProfile(authUserId, name, email, phone, role, profileImage);
	}

	@GetMapping("/profile")
	public UserProfile getMyProfile(Authentication authentication) {

		return userProfileService.getProfileByEmail(authentication.getName());
	}

	@PostMapping(
		    value = "/profile",
		    consumes = MediaType.APPLICATION_JSON_VALUE
		)
		public UserProfile createProfile(
		        @RequestBody UserProfileRequest request) {

		    return userProfileService.createProfile(
		        request.getAuthUserId(),
		        request.getName(),
		        request.getEmail(),
		        request.getPhone(),
		        request.getRole(),
		        null
		    );
		}

	@GetMapping("/profile/{authUserId}")
	public UserProfile getProfile(@PathVariable Long authUserId) {

		return userProfileService.getProfile(authUserId);
	}

	@GetMapping("/profile-images/{fileName:.+}")
	public ResponseEntity<Resource> getProfileImage(@PathVariable String fileName) throws IOException {

		System.out.println("========================================");

		System.out.println("PROFILE IMAGE REQUEST: " + fileName);

		Path uploadPath = Paths.get(uploadDirectory).toAbsolutePath().normalize();

		Path filePath = uploadPath.resolve(fileName).normalize();

		System.out.println("IMAGE DIRECTORY: " + uploadPath);

		System.out.println("IMAGE PATH: " + filePath);

		// Security protection against ../
		if (!filePath.startsWith(uploadPath)) {

			System.out.println("INVALID IMAGE PATH");

			return ResponseEntity.badRequest().build();
		}

		if (!Files.exists(filePath)) {

			System.out.println("IMAGE NOT FOUND: " + filePath);

			return ResponseEntity.notFound().build();
		}

		if (!Files.isReadable(filePath)) {

			System.out.println("IMAGE NOT READABLE: " + filePath);

			return ResponseEntity.internalServerError().build();
		}

		Resource resource = new UrlResource(filePath.toUri());

		String contentType = Files.probeContentType(filePath);

		if (contentType == null) {

			String lowerName = fileName.toLowerCase();

			if (lowerName.endsWith(".png")) {

				contentType = "image/png";

			} else if (lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg")) {

				contentType = "image/jpeg";

			} else if (lowerName.endsWith(".webp")) {

				contentType = "image/webp";

			} else if (lowerName.endsWith(".gif")) {

				contentType = "image/gif";

			} else {

				contentType = "application/octet-stream";
			}
		}

		System.out.println("IMAGE CONTENT TYPE: " + contentType);

		System.out.println("IMAGE FOUND SUCCESSFULLY");

		System.out.println("========================================");

		return ResponseEntity.ok().contentType(MediaType.parseMediaType(contentType)).body(resource);
	}

	@GetMapping("/profile/id/{id}")
	public UserProfile getProfileById(@PathVariable Long id) {
		return userProfileService.getProfileById(id);
	}
}