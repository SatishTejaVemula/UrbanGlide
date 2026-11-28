
package com.ridesharing.auth;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import org.mockito.Mock;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import com.ridesharing.auth.client.UserClient;
import com.ridesharing.auth.controller.AuthController;
import com.ridesharing.auth.dto.LoginRequest;
import com.ridesharing.auth.dto.LoginResponse;
import com.ridesharing.auth.dto.RegisterRequest;
import com.ridesharing.auth.dto.UserProfileRequest;
import com.ridesharing.auth.entity.AuthUser;
import com.ridesharing.auth.repository.AuthUserRepository;
import com.ridesharing.auth.service.AuthService;
import com.ridesharing.auth.service.JWTService;

@ExtendWith(MockitoExtension.class)
class AuthServiceTests {

    @Mock
    private AuthUserRepository authUserRepository;

    @Mock
    private BCryptPasswordEncoder passwordEncoder;

    @Mock
    private JWTService jwtService;

    @Mock
    private UserClient userClient;

    private AuthService authService;

    private AuthController authController;

    @BeforeEach
    void setUp() {
        authService = new AuthService(
                authUserRepository,
                passwordEncoder,
                jwtService,
                userClient
        );

        authController = new AuthController(authService);
    }

    private RegisterRequest createRegisterRequest(
            String name, String email, String password,
            String phone, String role) {

        RegisterRequest request = new RegisterRequest();

        request.setName(name);
        request.setEmail(email);
        request.setPassword(password);
        request.setPhone(phone);
        request.setRole(role);

        return request;
    }

    private LoginRequest createLoginRequest(
            String email, String password) {

        LoginRequest request = new LoginRequest();

        request.setEmail(email);
        request.setPassword(password);

        return request;
    }

    // ==========================================
    // REGISTRATION TESTS
    // ==========================================

    @Test
    void testRegisterSuccessfully() {

        RegisterRequest request = createRegisterRequest(
                "Satish",
                "satish@gmail.com",
                "password123",
                "9876543210",
                "PASSENGER"
        );

        when(authUserRepository.existsByEmail("satish@gmail.com"))
                .thenReturn(false);

        when(passwordEncoder.encode("password123"))
                .thenReturn("encodedPassword");

        when(authUserRepository.save(any(AuthUser.class)))
                .thenAnswer(invocation -> {

                    AuthUser user = invocation.getArgument(0);

                    ReflectionTestUtils.setField(user, "id", 1L);

                    return user;
                });

        AuthUser result = authService.register(request);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        assertEquals("Satish", result.getName());
        assertEquals("satish@gmail.com", result.getEmail());
        assertEquals("encodedPassword", result.getPassword());
        assertEquals("PASSENGER", result.getRole());

        verify(authUserRepository).save(any(AuthUser.class));

        verify(userClient).createProfile(any(UserProfileRequest.class));
    }

    @Test
    void testRegisterWithDefaultRoleWhenRoleIsNull() {

        RegisterRequest request = createRegisterRequest(
                "Satish",
                "satish@gmail.com",
                "password123",
                "9876543210",
                null
        );

        when(authUserRepository.existsByEmail(anyString()))
                .thenReturn(false);

        when(passwordEncoder.encode(anyString()))
                .thenReturn("encodedPassword");

        when(authUserRepository.save(any(AuthUser.class)))
                .thenAnswer(invocation -> {

                    AuthUser user = invocation.getArgument(0);

                    ReflectionTestUtils.setField(user, "id", 1L);

                    return user;
                });

        AuthUser result = authService.register(request);

        assertEquals("PASSENGER", result.getRole());
    }

    @Test
    void testRegisterWithDefaultRoleWhenRoleIsBlank() {

        RegisterRequest request = createRegisterRequest(
                "Satish",
                "satish@gmail.com",
                "password123",
                "9876543210",
                "   "
        );

        when(authUserRepository.existsByEmail(anyString()))
                .thenReturn(false);

        when(passwordEncoder.encode(anyString()))
                .thenReturn("encodedPassword");

        when(authUserRepository.save(any(AuthUser.class)))
                .thenAnswer(invocation -> {

                    AuthUser user = invocation.getArgument(0);

                    ReflectionTestUtils.setField(user, "id", 2L);

                    return user;
                });

        AuthUser result = authService.register(request);

        assertEquals("PASSENGER", result.getRole());
    }

    @Test
    void testRegisterWithRoleConvertedToUppercase() {

        RegisterRequest request = createRegisterRequest(
                "Satish",
                "driver@gmail.com",
                "password123",
                "9876543210",
                "driver"
        );

        when(authUserRepository.existsByEmail(anyString()))
                .thenReturn(false);

        when(passwordEncoder.encode(anyString()))
                .thenReturn("encodedPassword");

        when(authUserRepository.save(any(AuthUser.class)))
                .thenAnswer(invocation -> {

                    AuthUser user = invocation.getArgument(0);

                    ReflectionTestUtils.setField(user, "id", 3L);

                    return user;
                });

        AuthUser result = authService.register(request);

        assertEquals("DRIVER", result.getRole());
    }

    @Test
    void testRegisterRejectsExistingEmail() {

        RegisterRequest request = createRegisterRequest(
                "Satish",
                "existing@gmail.com",
                "password123",
                "9876543210",
                "PASSENGER"
        );

        when(authUserRepository.existsByEmail("existing@gmail.com"))
                .thenReturn(true);

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> authService.register(request)
        );

        assertEquals("Email already registered", exception.getMessage());

        verify(authUserRepository, never()).save(any(AuthUser.class));

        verify(userClient, never()).createProfile(any());
    }

    @Test
    void testRegisterCreatesCorrectUserProfile() {

        RegisterRequest request = createRegisterRequest(
                "Satish",
                "satish@gmail.com",
                "password123",
                "9876543210",
                "PASSENGER"
        );

        when(authUserRepository.existsByEmail(anyString()))
                .thenReturn(false);

        when(passwordEncoder.encode(anyString()))
                .thenReturn("encodedPassword");

        when(authUserRepository.save(any(AuthUser.class)))
                .thenAnswer(invocation -> {

                    AuthUser user = invocation.getArgument(0);

                    ReflectionTestUtils.setField(user, "id", 10L);

                    return user;
                });

        authService.register(request);

        ArgumentCaptor<UserProfileRequest> captor =
                ArgumentCaptor.forClass(UserProfileRequest.class);

        verify(userClient).createProfile(captor.capture());

        UserProfileRequest profile = captor.getValue();

        assertEquals(10L, profile.getAuthUserId());
        assertEquals("Satish", profile.getName());
        assertEquals("satish@gmail.com", profile.getEmail());
        assertEquals("9876543210", profile.getPhone());
        assertEquals("PASSENGER", profile.getRole());
        assertNull(profile.getProfileImage());
    }

    @Test
    void testRegisterPropagatesUserServiceFailure() {

        RegisterRequest request = createRegisterRequest(
                "Satish",
                "satish@gmail.com",
                "password123",
                "9876543210",
                "PASSENGER"
        );

        when(authUserRepository.existsByEmail(anyString()))
                .thenReturn(false);

        when(passwordEncoder.encode(anyString()))
                .thenReturn("encodedPassword");

        when(authUserRepository.save(any(AuthUser.class)))
                .thenAnswer(invocation -> {

                    AuthUser user = invocation.getArgument(0);

                    ReflectionTestUtils.setField(user, "id", 11L);

                    return user;
                });

        doThrow(new RuntimeException("User Service unavailable"))
                .when(userClient)
                .createProfile(any(UserProfileRequest.class));

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> authService.register(request)
        );

        assertEquals("User Service unavailable", exception.getMessage());

        verify(authUserRepository).save(any(AuthUser.class));

        verify(userClient).createProfile(any(UserProfileRequest.class));
    }

    // ==========================================
    // LOGIN TESTS
    // ==========================================

    @Test
    void testLoginSuccessfully() {

        AuthUser user = new AuthUser(
                "Satish",
                "satish@gmail.com",
                "encodedPassword",
                "PASSENGER"
        );

        LoginRequest request = createLoginRequest(
                "satish@gmail.com",
                "password123"
        );

        when(authUserRepository.findByEmail("satish@gmail.com"))
                .thenReturn(Optional.of(user));

        when(passwordEncoder.matches("password123", "encodedPassword"))
                .thenReturn(true);

        when(jwtService.generateToken("satish@gmail.com", "PASSENGER"))
                .thenReturn("valid-jwt-token");

        LoginResponse response = authService.login(request);

        assertNotNull(response);
        assertEquals("valid-jwt-token", response.getToken());
        assertEquals("Satish", response.getName());
        assertEquals("satish@gmail.com", response.getEmail());
        assertEquals("PASSENGER", response.getRole());

        verify(jwtService).generateToken(
                "satish@gmail.com",
                "PASSENGER"
        );
    }

    @Test
    void testLoginWithInvalidEmail() {

        LoginRequest request = createLoginRequest(
                "wrong@gmail.com",
                "password123"
        );

        when(authUserRepository.findByEmail("wrong@gmail.com"))
                .thenReturn(Optional.empty());

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> authService.login(request)
        );

        assertEquals(
                "Invalid email or password",
                exception.getMessage()
        );

        verify(passwordEncoder, never()).matches(anyString(), anyString());

        verify(jwtService, never()).generateToken(anyString(), anyString());
    }

    @Test
    void testLoginWithIncorrectPassword() {

        AuthUser user = new AuthUser(
                "Satish",
                "satish@gmail.com",
                "encodedPassword",
                "PASSENGER"
        );

        LoginRequest request = createLoginRequest(
                "satish@gmail.com",
                "wrongPassword"
        );

        when(authUserRepository.findByEmail("satish@gmail.com"))
                .thenReturn(Optional.of(user));

        when(passwordEncoder.matches("wrongPassword", "encodedPassword"))
                .thenReturn(false);

        RuntimeException exception = assertThrows(
                RuntimeException.class,
                () -> authService.login(request)
        );

        assertEquals(
                "Invalid email or password",
                exception.getMessage()
        );

        verify(jwtService, never()).generateToken(anyString(), anyString());
    }

    // ==========================================
    // AUTH CONTROLLER TESTS
    // ==========================================

    @Test
    void testAuthControllerTestEndpoint() {

        String result = authController.test();

        assertEquals("Auth Service is Running!", result);
    }

    @Test
    void testAuthControllerRegisterSuccessfully() {

        RegisterRequest request = createRegisterRequest(
                "Satish",
                "satish@gmail.com",
                "password123",
                "9876543210",
                "PASSENGER"
        );

        AuthUser user = new AuthUser(
                "Satish",
                "satish@gmail.com",
                "encodedPassword",
                "PASSENGER"
        );

        when(authUserRepository.existsByEmail(anyString()))
                .thenReturn(false);

        when(passwordEncoder.encode(anyString()))
                .thenReturn("encodedPassword");

        when(authUserRepository.save(any(AuthUser.class)))
                .thenReturn(user);

        ResponseEntity<?> response = authController.register(request);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertSame(user, response.getBody());
    }

    @Test
    void testAuthControllerRegisterFailure() {

        RegisterRequest request = createRegisterRequest(
                "Satish",
                "existing@gmail.com",
                "password123",
                "9876543210",
                "PASSENGER"
        );

        when(authUserRepository.existsByEmail(anyString()))
                .thenReturn(true);

        ResponseEntity<?> response = authController.register(request);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());

        assertInstanceOf(Map.class, response.getBody());

        Map<?, ?> body = (Map<?, ?>) response.getBody();

        assertEquals("Email already registered", body.get("error"));
    }

    @Test
    void testAuthControllerLoginSuccessfully() {

        LoginRequest request = createLoginRequest(
                "satish@gmail.com",
                "password123"
        );

        AuthUser user = new AuthUser(
                "Satish",
                "satish@gmail.com",
                "encodedPassword",
                "PASSENGER"
        );

        when(authUserRepository.findByEmail(anyString()))
                .thenReturn(Optional.of(user));

        when(passwordEncoder.matches(anyString(), anyString()))
                .thenReturn(true);

        when(jwtService.generateToken(anyString(), anyString()))
                .thenReturn("valid-jwt-token");

        ResponseEntity<?> response = authController.login(request);

        assertEquals(HttpStatus.OK, response.getStatusCode());

        assertInstanceOf(LoginResponse.class, response.getBody());

        LoginResponse body = (LoginResponse) response.getBody();

        assertEquals("valid-jwt-token", body.getToken());
        assertEquals("Satish", body.getName());
    }

    @Test
    void testAuthControllerLoginFailure() {

        LoginRequest request = createLoginRequest(
                "wrong@gmail.com",
                "wrongPassword"
        );

        when(authUserRepository.findByEmail(anyString()))
                .thenReturn(Optional.empty());

        ResponseEntity<?> response = authController.login(request);

        assertEquals(HttpStatus.UNAUTHORIZED, response.getStatusCode());

        assertInstanceOf(Map.class, response.getBody());

        Map<?, ?> body = (Map<?, ?>) response.getBody();

        assertEquals(
                "Invalid email or password",
                body.get("error")
        );
    }

    @Test
    void testAuthControllerMe() {

        Authentication authentication = mock(Authentication.class);

        when(authentication.getName())
                .thenReturn("satish@gmail.com");

        String result = authController.me(authentication);

        assertEquals(
                "Authenticated user: satish@gmail.com",
                result
        );
    }

    @Test
    void testAuthControllerGetUserByEmail() {

        String result = authController.getUserByEmail("satish@gmail.com");

        assertEquals("User found: satish@gmail.com", result);
    }
}
