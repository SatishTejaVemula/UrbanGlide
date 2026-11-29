
package com.ridesharing.ride.security;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import javax.crypto.SecretKey;

import org.junit.jupiter.api.AfterEach;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@ExtendWith(MockitoExtension.class)
class JwtSecurityTests {

    private static final String SECRET =
            "test-jwt-secret-for-ride-unit-tests-only-2026";

    private final SecretKey key = Keys.hmacShaKeyFor(
            SECRET.getBytes(StandardCharsets.UTF_8)
    );

    private JwtService jwtService;

    @Mock
    private JwtService mockedJwtService;

    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @BeforeEach
    void setUp() {

        jwtService = new JwtService(SECRET);

        jwtAuthenticationFilter =
                new JwtAuthenticationFilter(mockedJwtService);

        SecurityContextHolder.clearContext();
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    // =====================================================
    // HELPER METHOD
    // =====================================================

    private String generateToken(
            String email,
            String role,
            Date expiration) {

        var builder = Jwts.builder()
                .subject(email)
                .issuedAt(new Date());

        if (role != null) {
            builder.claim("role", role);
        }

        if (expiration != null) {
            builder.expiration(expiration);
        }

        return builder
                .signWith(key)
                .compact();
    }

    private String generateValidToken(
            String email,
            String role) {

        return generateToken(
                email,
                role,
                new Date(System.currentTimeMillis() + 3600000)
        );
    }

    private MockHttpServletRequest createRequest(String token) {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.setMethod("GET");
        request.setRequestURI("/api/rides");

        request.addHeader(
                "Authorization",
                "Bearer " + token
        );

        return request;
    }

    // =====================================================
    // JWT SERVICE TESTS
    // =====================================================

    @Test
    void testExtractEmailSuccessfully() {

        String token = generateValidToken(
                "driver@gmail.com",
                "DRIVER"
        );

        String email = jwtService.extractEmail(token);

        assertEquals("driver@gmail.com", email);
    }

    @Test
    void testExtractClaimsSuccessfully() {

        String token = generateValidToken(
                "driver@gmail.com",
                "DRIVER"
        );

        var claims = jwtService.extractClaims(token);

        assertNotNull(claims);

        assertEquals(
                "driver@gmail.com",
                claims.getSubject()
        );

        assertEquals(
                "DRIVER",
                claims.get("role", String.class)
        );
    }

    @Test
    void testTokenIsValid() {

        String token = generateValidToken(
                "driver@gmail.com",
                "DRIVER"
        );

        assertTrue(jwtService.isTokenValid(token));
    }

    @Test
    void testExpiredTokenIsInvalid() {

        String token = generateToken(
                "driver@gmail.com",
                "DRIVER",
                new Date(System.currentTimeMillis() - 10000)
        );

        assertFalse(jwtService.isTokenValid(token));
    }

    @Test
    void testTokenWithoutExpirationIsInvalid() {

        String token = generateToken(
                "driver@gmail.com",
                "DRIVER",
                null
        );

        assertFalse(jwtService.isTokenValid(token));
    }

    @Test
    void testMalformedTokenIsInvalid() {

        assertFalse(
                jwtService.isTokenValid("invalid.jwt.token")
        );
    }

    @Test
    void testEmptyTokenIsInvalid() {

        assertFalse(jwtService.isTokenValid(""));
    }

    @Test
    void testTokenSignedWithWrongSecretIsInvalid() {

        SecretKey wrongKey = Keys.hmacShaKeyFor(
                "anotherSecretKeyForJwtAuthentication2026Secure"
                        .getBytes(StandardCharsets.UTF_8)
        );

        String token = Jwts.builder()
                .subject("driver@gmail.com")
                .claim("role", "DRIVER")
                .issuedAt(new Date())
                .expiration(
                        new Date(System.currentTimeMillis() + 3600000)
                )
                .signWith(wrongKey)
                .compact();

        assertFalse(jwtService.isTokenValid(token));
    }

    @Test
    void testExtractEmailFromTokenWithDifferentEmail() {

        String token = generateValidToken(
                "passenger@gmail.com",
                "PASSENGER"
        );

        assertEquals(
                "passenger@gmail.com",
                jwtService.extractEmail(token)
        );
    }

    // =====================================================
    // JWT AUTHENTICATION FILTER TESTS
    // =====================================================

    @Test
    void testFilterWithoutAuthorizationHeader() throws Exception {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.setMethod("GET");
        request.setRequestURI("/api/rides");

        MockHttpServletResponse response =
                new MockHttpServletResponse();

        MockFilterChain chain = new MockFilterChain();

        jwtAuthenticationFilter.doFilter(
                request,
                response,
                chain
        );

        assertNull(
                SecurityContextHolder.getContext()
                        .getAuthentication()
        );

        verifyNoInteractions(mockedJwtService);
    }

    @Test
    void testFilterWithNonBearerAuthorizationHeader()
            throws Exception {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        request.addHeader(
                "Authorization",
                "Basic abc123"
        );

        MockHttpServletResponse response =
                new MockHttpServletResponse();

        MockFilterChain chain = new MockFilterChain();

        jwtAuthenticationFilter.doFilter(
                request,
                response,
                chain
        );

        assertNull(
                SecurityContextHolder.getContext()
                        .getAuthentication()
        );

        verifyNoInteractions(mockedJwtService);
    }

    @Test
    void testFilterWithInvalidToken() throws Exception {

        when(mockedJwtService.isTokenValid("invalid-token"))
                .thenReturn(false);

        MockHttpServletRequest request =
                createRequest("invalid-token");

        MockHttpServletResponse response =
                new MockHttpServletResponse();

        MockFilterChain chain = new MockFilterChain();

        jwtAuthenticationFilter.doFilter(
                request,
                response,
                chain
        );

        assertNull(
                SecurityContextHolder.getContext()
                        .getAuthentication()
        );

        verify(mockedJwtService).isTokenValid("invalid-token");
    }

    @Test
    void testFilterWithValidDriverToken() throws Exception {

        when(mockedJwtService.isTokenValid("valid-token"))
                .thenReturn(true);

        when(mockedJwtService.extractEmail("valid-token"))
                .thenReturn("driver@gmail.com");

        var claims = Jwts.claims()
                .subject("driver@gmail.com")
                .add("role", "DRIVER")
                .build();

        when(mockedJwtService.extractClaims("valid-token"))
                .thenReturn(claims);

        MockHttpServletRequest request =
                createRequest("valid-token");

        MockHttpServletResponse response =
                new MockHttpServletResponse();

        MockFilterChain chain = new MockFilterChain();

        jwtAuthenticationFilter.doFilter(
                request,
                response,
                chain
        );

        Authentication authentication =
                SecurityContextHolder.getContext()
                        .getAuthentication();

        assertNotNull(authentication);

        assertEquals(
                "driver@gmail.com",
                authentication.getName()
        );

        assertTrue(
                authentication.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority()
                                        .equals("ROLE_DRIVER"))
        );
    }

    @Test
    void testFilterWithPassengerRole() throws Exception {

        when(mockedJwtService.isTokenValid("passenger-token"))
                .thenReturn(true);

        when(mockedJwtService.extractEmail("passenger-token"))
                .thenReturn("passenger@gmail.com");

        var claims = Jwts.claims()
                .subject("passenger@gmail.com")
                .add("role", "PASSENGER")
                .build();

        when(mockedJwtService.extractClaims("passenger-token"))
                .thenReturn(claims);

        jwtAuthenticationFilter.doFilter(
                createRequest("passenger-token"),
                new MockHttpServletResponse(),
                new MockFilterChain()
        );

        Authentication authentication =
                SecurityContextHolder.getContext()
                        .getAuthentication();

        assertNotNull(authentication);

        assertTrue(
                authentication.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority()
                                        .equals("ROLE_PASSENGER"))
        );
    }

    @Test
    void testFilterWithRoleAlreadyHavingRolePrefix()
            throws Exception {

        when(mockedJwtService.isTokenValid("prefixed-token"))
                .thenReturn(true);

        when(mockedJwtService.extractEmail("prefixed-token"))
                .thenReturn("driver@gmail.com");

        var claims = Jwts.claims()
                .subject("driver@gmail.com")
                .add("role", "ROLE_DRIVER")
                .build();

        when(mockedJwtService.extractClaims("prefixed-token"))
                .thenReturn(claims);

        jwtAuthenticationFilter.doFilter(
                createRequest("prefixed-token"),
                new MockHttpServletResponse(),
                new MockFilterChain()
        );

        Authentication authentication =
                SecurityContextHolder.getContext()
                        .getAuthentication();

        assertNotNull(authentication);

        assertEquals(
                "ROLE_DRIVER",
                authentication.getAuthorities()
                        .iterator()
                        .next()
                        .getAuthority()
        );
    }

    @Test
    void testFilterWithMissingRole() throws Exception {

        when(mockedJwtService.isTokenValid("no-role-token"))
                .thenReturn(true);

        when(mockedJwtService.extractEmail("no-role-token"))
                .thenReturn("driver@gmail.com");

        var claims = Jwts.claims()
                .subject("driver@gmail.com")
                .build();

        when(mockedJwtService.extractClaims("no-role-token"))
                .thenReturn(claims);

        jwtAuthenticationFilter.doFilter(
                createRequest("no-role-token"),
                new MockHttpServletResponse(),
                new MockFilterChain()
        );

        assertNull(
                SecurityContextHolder.getContext()
                        .getAuthentication()
        );
    }

    @Test
    void testFilterWithBlankRole() throws Exception {

        when(mockedJwtService.isTokenValid("blank-role-token"))
                .thenReturn(true);

        when(mockedJwtService.extractEmail("blank-role-token"))
                .thenReturn("driver@gmail.com");

        var claims = Jwts.claims()
                .subject("driver@gmail.com")
                .add("role", " ")
                .build();

        when(mockedJwtService.extractClaims("blank-role-token"))
                .thenReturn(claims);

        jwtAuthenticationFilter.doFilter(
                createRequest("blank-role-token"),
                new MockHttpServletResponse(),
                new MockFilterChain()
        );

        assertNull(
                SecurityContextHolder.getContext()
                        .getAuthentication()
        );
    }

    @Test
    void testFilterWhenJwtServiceThrowsException()
            throws Exception {

        when(mockedJwtService.isTokenValid("exception-token"))
                .thenThrow(new RuntimeException("JWT error"));

        jwtAuthenticationFilter.doFilter(
                createRequest("exception-token"),
                new MockHttpServletResponse(),
                new MockFilterChain()
        );

        assertNull(
                SecurityContextHolder.getContext()
                        .getAuthentication()
        );
    }

    @Test
    void testFilterDoesNotAuthenticateExpiredToken()
            throws Exception {

        when(mockedJwtService.isTokenValid("expired-token"))
                .thenReturn(false);

        jwtAuthenticationFilter.doFilter(
                createRequest("expired-token"),
                new MockHttpServletResponse(),
                new MockFilterChain()
        );

        assertNull(
                SecurityContextHolder.getContext()
                        .getAuthentication()
        );
    }
}
