package com.ridesharing.auth.service;

import com.ridesharing.auth.client.UserClient;
import com.ridesharing.auth.dto.LoginRequest;
import com.ridesharing.auth.dto.LoginResponse;
import com.ridesharing.auth.dto.RegisterRequest;
import com.ridesharing.auth.dto.UserProfileRequest;
import com.ridesharing.auth.entity.AuthUser;
import com.ridesharing.auth.repository.AuthUserRepository;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AuthUserRepository authUserRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JWTService jwtService;
    private final UserClient userClient;

    public AuthService(
            AuthUserRepository authUserRepository,
            BCryptPasswordEncoder passwordEncoder,
            JWTService jwtService,
            UserClient userClient) {

        this.authUserRepository = authUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.userClient = userClient;
    }

    public AuthUser register(RegisterRequest request) {

        if (authUserRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        String role = request.getRole();

        if (role == null || role.isBlank()) {
            role = "PASSENGER";
        } else {
            role = role.toUpperCase();
        }

        if (!role.equals("PASSENGER") && !role.equals("DRIVER")) {
            throw new RuntimeException(
                    "Public registration supports only PASSENGER and DRIVER roles");
        }

        AuthUser user = new AuthUser();

        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);

        AuthUser savedUser = authUserRepository.save(user);

        UserProfileRequest profileRequest = new UserProfileRequest(
                savedUser.getId(),
                savedUser.getName(),
                savedUser.getEmail(),
                request.getPhone(),
                null,
                savedUser.getRole()
        );

        userClient.createProfile(profileRequest);

        return savedUser;
    }

    public LoginResponse login(LoginRequest request) {

        AuthUser user = authUserRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(
                request.getPassword(), user.getPassword())) {

            throw new RuntimeException("Invalid email or password");
        }

        String token = jwtService.generateToken(
                user.getEmail(), user.getRole());

        return new LoginResponse(
                token,
                user.getName(),
                user.getEmail(),
                user.getRole()
        );
    }
}
