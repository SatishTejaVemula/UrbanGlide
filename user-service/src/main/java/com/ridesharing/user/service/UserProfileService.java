package com.ridesharing.user.service;

import com.ridesharing.user.entity.UserProfile;
import com.ridesharing.user.repository.UserProfileRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
public class UserProfileService {

	private static final Logger logger = LoggerFactory.getLogger(UserProfileService.class);

	private final UserProfileRepository repository;

	private final Path uploadDirectory;

	public UserProfileService(UserProfileRepository repository) {
		this(repository, Paths.get("uploads/profile-images"));
	}

	@Autowired
	public UserProfileService(UserProfileRepository repository,
			@Value("${app.uploads.directory:uploads/profile-images}") String uploadDirectory) {
		this(repository, Paths.get(uploadDirectory));
	}

	private UserProfileService(UserProfileRepository repository, Path uploadDirectory) {
		this.repository = repository;
		this.uploadDirectory = uploadDirectory.toAbsolutePath().normalize();
		try {
			Files.createDirectories(this.uploadDirectory);
		} catch (IOException e) {
			logger.error("Could not create profile image directory at {}", this.uploadDirectory, e);
			throw new IllegalStateException("Could not create profile image directory at " + this.uploadDirectory, e);
		}
	}

	public UserProfile createProfile(Long authUserId, String name, String email, String phone, String role,
			MultipartFile profileImage) {

		if (repository.existsByAuthUserId(authUserId)) {

			throw new RuntimeException("Profile already exists");
		}

		UserProfile profile = new UserProfile();

		profile.setAuthUserId(authUserId);
		profile.setName(name);
		profile.setEmail(email);
		profile.setPhone(phone);
		profile.setRole(role);

		profile.setRating(5.0);

		if (profileImage != null && !profileImage.isEmpty()) {

			String imageFileName = saveProfileImage(profileImage);

			profile.setProfileImage(imageFileName);
		}

		return repository.save(profile);
	}

	public UserProfile getProfile(Long authUserId) {

		return repository.findByAuthUserId(authUserId).orElseThrow(() -> new RuntimeException("Profile not found"));
	}

	public UserProfile getProfileByEmail(String email) {

		return repository.findByEmail(email).orElseThrow(() -> new RuntimeException("Profile not found"));
	}

	public UserProfile updateProfile(Long authUserId, String name, String phone, MultipartFile profileImage) {

		UserProfile profile = getProfile(authUserId);

		profile.setName(name);
		profile.setPhone(phone);

		if (profileImage != null && !profileImage.isEmpty()) {

			deleteOldImage(profile.getProfileImage());

			String newImage = saveProfileImage(profileImage);

			profile.setProfileImage(newImage);
		}

		return repository.save(profile);
	}

	public UserProfile updateProfileByEmail(String email, String name, String phone, MultipartFile profileImage) {

		UserProfile profile = repository.findByEmail(email)
				.orElseThrow(() -> new RuntimeException("Profile not found"));

		profile.setName(name);
		profile.setPhone(phone);

		if (profileImage != null && !profileImage.isEmpty()) {

			deleteOldImage(profile.getProfileImage());

			String newImage = saveProfileImage(profileImage);

			profile.setProfileImage(newImage);
		}

		return repository.save(profile);
	}

	private String saveProfileImage(MultipartFile file) {

		if (file == null || file.isEmpty()) {

			return null;
		}

		String contentType = file.getContentType();

		if (contentType == null || !contentType.startsWith("image/")) {

			throw new RuntimeException("Only image files are allowed");
		}

		String originalName = file.getOriginalFilename();

		String extension = "";

		if (originalName != null && originalName.contains(".")) {

			extension = originalName.substring(originalName.lastIndexOf("."));
		}

		String fileName = UUID.randomUUID() + extension.toLowerCase();

		Path destination = uploadDirectory.resolve(fileName);

		try {
			Files.copy(file.getInputStream(), destination, StandardCopyOption.REPLACE_EXISTING);
			return fileName;
		} catch (IOException e) {
			logger.error("Failed to save profile image to {}", destination, e);
			throw new IllegalStateException("Failed to save profile image to " + destination, e);
		}
	}

	private void deleteOldImage(String fileName) {

		if (fileName == null || fileName.isBlank()) {

			return;
		}

		try {
			Path oldFile = uploadDirectory.resolve(fileName);
			Files.deleteIfExists(oldFile);
		} catch (IOException e) {
			logger.warn("Could not delete old profile image {}", uploadDirectory.resolve(fileName), e);
		}
	}

	public UserProfile getProfileById(Long id) {
		return repository.findById(id).orElseThrow(() -> new RuntimeException("Profile not found"));
	}
}