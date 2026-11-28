package com.ridesharing.auth.dto;

public class UserProfileRequest {

	private Long authUserId;
	private String name;
	private String email;
	private String phone;
	private String profileImage;
	private String role;

	public UserProfileRequest() {
	}

	public UserProfileRequest(Long authUserId, String name, String email, String phone, String profileImage,
			String role) {

		this.authUserId = authUserId;
		this.name = name;
		this.email = email;
		this.phone = phone;
		this.profileImage = profileImage;
		this.role = role;
	}

	public Long getAuthUserId() {
		return authUserId;
	}

	public void setAuthUserId(Long authUserId) {
		this.authUserId = authUserId;
	}

	public String getName() {
		return name;
	}

	public void setName(String name) {
		this.name = name;
	}

	public String getEmail() {
		return email;
	}

	public void setEmail(String email) {
		this.email = email;
	}

	public String getPhone() {
		return phone;
	}

	public void setPhone(String phone) {
		this.phone = phone;
	}

	public String getProfileImage() {
		return profileImage;
	}

	public void setProfileImage(String profileImage) {
		this.profileImage = profileImage;
	}

	public String getRole() {
		return role;
	}

	public void setRole(String role) {
		this.role = role;
	}
}