
package com.ridesharing.user;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.AfterEach;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import static org.mockito.ArgumentMatchers.any;
import org.mockito.Mock;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.core.Authentication;

import com.ridesharing.user.controller.UserProfileController;
import com.ridesharing.user.dto.UserProfileRequest;
import com.ridesharing.user.entity.UserProfile;
import com.ridesharing.user.repository.UserProfileRepository;
import com.ridesharing.user.service.UserProfileService;

@ExtendWith(MockitoExtension.class)
class UserServiceTests {

    @Mock
    private UserProfileRepository repository;

    @Mock
    private UserProfileService controllerService;

    private UserProfileService service;
    private UserProfileController controller;

    private final List<String> createdImageFiles = new ArrayList<>();

    private final Path uploadDirectory =
            Paths.get("uploads/profile-images");

    @BeforeEach
    void setUp() {
        service = new UserProfileService(repository);
        controller = new UserProfileController(controllerService);
    }

    @AfterEach
    void cleanUp() throws IOException {
        for (String fileName : createdImageFiles) {
            Files.deleteIfExists(uploadDirectory.resolve(fileName));
        }
        createdImageFiles.clear();
    }

    private UserProfile createSampleProfile() {
        return new UserProfile(
                101L,
                "Satish",
                "satish@example.com",
                "9876543210",
                null,
                "PASSENGER",
                5.0
        );
    }

    private MockMultipartFile createImage(String name) {
        return new MockMultipartFile(
                "profileImage",
                name,
                "image/png",
                "test-image-content".getBytes()
        );
    }

    private void trackImage(UserProfile profile) {
        if (profile.getProfileImage() != null) {
            createdImageFiles.add(profile.getProfileImage());
        }
    }

    // =====================================================
    // CREATE PROFILE TESTS
    // =====================================================

    @Test
    void testCreateProfileSuccessfully() {

        when(repository.existsByAuthUserId(101L)).thenReturn(false);

        when(repository.save(any(UserProfile.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        UserProfile result = service.createProfile(
                101L,
                "Satish",
                "satish@example.com",
                "9876543210",
                "PASSENGER",
                null
        );

        assertNotNull(result);
        assertEquals(101L, result.getAuthUserId());
        assertEquals("Satish", result.getName());
        assertEquals("satish@example.com", result.getEmail());
        assertEquals("9876543210", result.getPhone());
        assertEquals("PASSENGER", result.getRole());
        assertEquals(5.0, result.getRating());
        assertNull(result.getProfileImage());

        verify(repository).existsByAuthUserId(101L);
        verify(repository).save(any(UserProfile.class));
    }

    @Test
    void testCreateProfileWithNullPhone() {

        when(repository.existsByAuthUserId(101L)).thenReturn(false);

        when(repository.save(any(UserProfile.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        UserProfile result = service.createProfile(
                101L,
                "Satish",
                "satish@example.com",
                null,
                "DRIVER",
                null
        );

        assertNotNull(result);
        assertNull(result.getPhone());
        assertEquals("DRIVER", result.getRole());
    }

    @Test
    void testCreateProfileWhenProfileAlreadyExists() {

        when(repository.existsByAuthUserId(101L)).thenReturn(true);

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> service.createProfile(
                        101L,
                        "Satish",
                        "satish@example.com",
                        "9876543210",
                        "PASSENGER",
                        null
                )
        );

        assertEquals("Profile already exists", exception.getMessage());

        verify(repository, never()).save(any(UserProfile.class));
    }

    @Test
    void testCreateProfileWithValidImage() {

        when(repository.existsByAuthUserId(101L)).thenReturn(false);

        when(repository.save(any(UserProfile.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        UserProfile result = service.createProfile(
                101L,
                "Satish",
                "satish@example.com",
                "9876543210",
                "PASSENGER",
                createImage("profile.png")
        );

        trackImage(result);

        assertNotNull(result.getProfileImage());
        assertTrue(result.getProfileImage().endsWith(".png"));
        assertTrue(Files.exists(
                uploadDirectory.resolve(result.getProfileImage())
        ));

        verify(repository).save(any(UserProfile.class));
    }

    @Test
    void testCreateProfileWithInvalidImageType() {

        when(repository.existsByAuthUserId(101L)).thenReturn(false);

        MockMultipartFile file = new MockMultipartFile(
                "profileImage",
                "document.txt",
                "text/plain",
                "not an image".getBytes()
        );

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> service.createProfile(
                        101L,
                        "Satish",
                        "satish@example.com",
                        "9876543210",
                        "PASSENGER",
                        file
                )
        );

        assertEquals(
                "Only image files are allowed",
                exception.getMessage()
        );

        verify(repository, never()).save(any(UserProfile.class));
    }

    @Test
    void testCreateProfileWithMissingImageContentType() {

        when(repository.existsByAuthUserId(101L)).thenReturn(false);

        MockMultipartFile file = new MockMultipartFile(
                "profileImage",
                "profile.png",
                null,
                "image-content".getBytes()
        );

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> service.createProfile(
                        101L,
                        "Satish",
                        "satish@example.com",
                        "9876543210",
                        "PASSENGER",
                        file
                )
        );

        assertEquals(
                "Only image files are allowed",
                exception.getMessage()
        );
    }

    // =====================================================
    // GET PROFILE TESTS
    // =====================================================

    @Test
    void testGetProfileSuccessfully() {

        UserProfile profile = createSampleProfile();

        when(repository.findByAuthUserId(101L))
                .thenReturn(Optional.of(profile));

        UserProfile result = service.getProfile(101L);

        assertNotNull(result);
        assertEquals("Satish", result.getName());
        assertEquals(101L, result.getAuthUserId());

        verify(repository).findByAuthUserId(101L);
    }

    @Test
    void testGetProfileNotFound() {

        when(repository.findByAuthUserId(999L))
                .thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> service.getProfile(999L)
        );

        assertEquals("Profile not found", exception.getMessage());
    }

    @Test
    void testGetProfileByEmailSuccessfully() {

        UserProfile profile = createSampleProfile();

        when(repository.findByEmail("satish@example.com"))
                .thenReturn(Optional.of(profile));

        UserProfile result =
                service.getProfileByEmail("satish@example.com");

        assertNotNull(result);
        assertEquals("satish@example.com", result.getEmail());

        verify(repository).findByEmail("satish@example.com");
    }

    @Test
    void testGetProfileByEmailNotFound() {

        when(repository.findByEmail("unknown@example.com"))
                .thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> service.getProfileByEmail("unknown@example.com")
        );

        assertEquals("Profile not found", exception.getMessage());
    }

    @Test
    void testGetProfileByIdSuccessfully() {

        UserProfile profile = createSampleProfile();

        when(repository.findById(1L))
                .thenReturn(Optional.of(profile));

        UserProfile result = service.getProfileById(1L);

        assertNotNull(result);
        assertEquals("Satish", result.getName());

        verify(repository).findById(1L);
    }

    @Test
    void testGetProfileByIdNotFound() {

        when(repository.findById(999L))
                .thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> service.getProfileById(999L)
        );

        assertEquals("Profile not found", exception.getMessage());
    }

    // =====================================================
    // UPDATE PROFILE TESTS
    // =====================================================

    @Test
    void testUpdateProfileSuccessfully() {

        UserProfile profile = createSampleProfile();

        when(repository.findByAuthUserId(101L))
                .thenReturn(Optional.of(profile));

        when(repository.save(any(UserProfile.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        UserProfile result = service.updateProfile(
                101L,
                "Updated Satish",
                "9999999999",
                null
        );

        assertEquals("Updated Satish", result.getName());
        assertEquals("9999999999", result.getPhone());
        assertEquals("satish@example.com", result.getEmail());
        assertEquals("PASSENGER", result.getRole());

        verify(repository).save(profile);
    }

    @Test
    void testUpdateProfileNotFound() {

        when(repository.findByAuthUserId(999L))
                .thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> service.updateProfile(
                        999L,
                        "New Name",
                        "9999999999",
                        null
                )
        );

        assertEquals("Profile not found", exception.getMessage());

        verify(repository, never()).save(any(UserProfile.class));
    }

    @Test
    void testUpdateProfileWithNewImage() throws IOException {

        UserProfile profile = createSampleProfile();

        String oldImageName = "old-test-image.png";
        Path oldImagePath = uploadDirectory.resolve(oldImageName);

        Files.createDirectories(uploadDirectory);
        Files.write(oldImagePath, "old-image".getBytes());

        when(repository.findByAuthUserId(101L))
                .thenReturn(Optional.of(profile));

        when(repository.save(any(UserProfile.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        profile.setProfileImage(oldImageName);

        UserProfile result = service.updateProfile(
                101L,
                "Updated Satish",
                "9999999999",
                createImage("new-profile.png")
        );

        trackImage(result);

        assertEquals("Updated Satish", result.getName());
        assertNotNull(result.getProfileImage());
        assertNotEquals(oldImageName, result.getProfileImage());
        assertFalse(Files.exists(oldImagePath));
        assertTrue(Files.exists(
                uploadDirectory.resolve(result.getProfileImage())
        ));
    }

    @Test
    void testUpdateProfileWithEmptyImagePreservesOldImage() {

        UserProfile profile = createSampleProfile();
        profile.setProfileImage("existing.png");

        when(repository.findByAuthUserId(101L))
                .thenReturn(Optional.of(profile));

        when(repository.save(any(UserProfile.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        MockMultipartFile emptyImage = new MockMultipartFile(
                "profileImage",
                "empty.png",
                "image/png",
                new byte[0]
        );

        UserProfile result = service.updateProfile(
                101L,
                "Updated Name",
                "8888888888",
                emptyImage
        );

        assertEquals("existing.png", result.getProfileImage());
    }

    @Test
    void testUpdateProfileByEmailSuccessfully() {

        UserProfile profile = createSampleProfile();

        when(repository.findByEmail("satish@example.com"))
                .thenReturn(Optional.of(profile));

        when(repository.save(any(UserProfile.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        UserProfile result = service.updateProfileByEmail(
                "satish@example.com",
                "Email Updated Name",
                "8888888888",
                null
        );

        assertEquals("Email Updated Name", result.getName());
        assertEquals("8888888888", result.getPhone());
        assertEquals("satish@example.com", result.getEmail());

        verify(repository).save(profile);
    }

    @Test
    void testUpdateProfileByEmailNotFound() {

        when(repository.findByEmail("unknown@example.com"))
                .thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> service.updateProfileByEmail(
                        "unknown@example.com",
                        "New Name",
                        "8888888888",
                        null
                )
        );

        assertEquals("Profile not found", exception.getMessage());
    }

    // =====================================================
    // CONTROLLER TESTS
    // =====================================================

    @Test
    void testControllerTestEndpoint() {

        String result = controller.test();

        assertEquals("User Service is Running!", result);
    }

    @Test
    void testControllerCreateProfileWithMultipartData() {

        UserProfile profile = createSampleProfile();

        when(controllerService.createProfile(
                101L,
                "Satish",
                "satish@example.com",
                "9876543210",
                "PASSENGER",
                null
        )).thenReturn(profile);

        UserProfile result = controller.createProfile(
                101L,
                "Satish",
                "satish@example.com",
                "9876543210",
                "PASSENGER",
                null
        );

        assertNotNull(result);
        assertEquals("Satish", result.getName());

        verify(controllerService).createProfile(
                101L,
                "Satish",
                "satish@example.com",
                "9876543210",
                "PASSENGER",
                null
        );
    }

    @Test
    void testControllerCreateProfileWithJsonRequest() {

        UserProfileRequest request = new UserProfileRequest();
        request.setAuthUserId(101L);
        request.setName("Satish");
        request.setEmail("satish@example.com");
        request.setPhone("9876543210");
        request.setRole("PASSENGER");

        UserProfile profile = createSampleProfile();

        when(controllerService.createProfile(
                101L,
                "Satish",
                "satish@example.com",
                "9876543210",
                "PASSENGER",
                null
        )).thenReturn(profile);

        UserProfile result = controller.createProfile(request);

        assertNotNull(result);
        assertEquals("Satish", result.getName());

        verify(controllerService).createProfile(
                101L,
                "Satish",
                "satish@example.com",
                "9876543210",
                "PASSENGER",
                null
        );
    }

    @Test
    void testControllerGetMyProfile() {

        Authentication authentication = mock(Authentication.class);
        UserProfile profile = createSampleProfile();

        when(authentication.getName())
                .thenReturn("satish@example.com");

        when(controllerService.getProfileByEmail("satish@example.com"))
                .thenReturn(profile);

        UserProfile result = controller.getMyProfile(authentication);

        assertNotNull(result);
        assertEquals("Satish", result.getName());

        verify(controllerService)
                .getProfileByEmail("satish@example.com");
    }

    @Test
    void testControllerGetProfileByAuthUserId() {

        UserProfile profile = createSampleProfile();

        when(controllerService.getProfile(101L))
                .thenReturn(profile);

        UserProfile result = controller.getProfile(101L);

        assertNotNull(result);
        assertEquals(101L, result.getAuthUserId());

        verify(controllerService).getProfile(101L);
    }

    @Test
    void testControllerGetProfileByDatabaseId() {

        UserProfile profile = createSampleProfile();

        when(controllerService.getProfileById(1L))
                .thenReturn(profile);

        UserProfile result = controller.getProfileById(1L);

        assertNotNull(result);
        assertEquals("Satish", result.getName());

        verify(controllerService).getProfileById(1L);
    }

    @Test
    void testControllerGetMissingProfileImage() throws IOException {

        ResponseEntity<Resource> response =
                controller.getProfileImage("missing-test-image.png");

        assertEquals(404, response.getStatusCode().value());
        assertNull(response.getBody());
    }

    @Test
    void testControllerRejectsProfileImagePathTraversal()
            throws IOException {

        ResponseEntity<Resource> response =
                controller.getProfileImage("../../application.properties");

        assertEquals(400, response.getStatusCode().value());
        assertNull(response.getBody());
    }
}
