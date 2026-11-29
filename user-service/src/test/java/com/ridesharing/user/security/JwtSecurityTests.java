
package com.ridesharing.user.security;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.concurrent.atomic.AtomicInteger;

import javax.crypto.SecretKey;

import org.junit.jupiter.api.AfterEach;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.servlet.FilterChain;

class JwtSecurityTests {

    private static final String SECRET =
            "test-jwt-secret-for-user-unit-tests-only-2026";

    private final SecretKey key = Keys.hmacShaKeyFor(
            SECRET.getBytes(StandardCharsets.UTF_8)
    );

    private JwtService jwtService;
    private JwtAuthenticationFilter filter;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService(SECRET);
        filter = new JwtAuthenticationFilter(jwtService);
        SecurityContextHolder.clearContext();
    }

    @AfterEach
    void cleanUp() {
        SecurityContextHolder.clearContext();
    }

    // =====================================================
    // JWT TOKEN CREATION HELPER FOR TESTS
    // =====================================================

    private String generateToken(
            String email,
            String role,
            Date expiration
    ) {
        return Jwts.builder()
                .subject(email)
                .claim("role", role)
                .issuedAt(new Date())
                .expiration(expiration)
                .signWith(key)
                .compact();
    }

    private String generateValidToken() {
        return generateToken(
                "satish@example.com",
                "DRIVER",
                new Date(System.currentTimeMillis() + 60 * 60 * 1000)
        );
    }

    private void executeFilter(String authorizationHeader)
            throws Exception {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        MockHttpServletResponse response =
                new MockHttpServletResponse();

        request.setMethod("GET");
        request.setRequestURI("/api/users/profile");

        if (authorizationHeader != null) {
            request.addHeader("Authorization", authorizationHeader);
        }

        AtomicInteger chainCalls = new AtomicInteger(0);

        FilterChain chain = (req, res) ->
                chainCalls.incrementAndGet();

        filter.doFilter(request, response, chain);

        assertEquals(
                1,
                chainCalls.get(),
                "Filter chain should execute exactly once"
        );
    }

    // =====================================================
    // JWT SERVICE TESTS
    // =====================================================

    @Test
    void testExtractEmailFromValidToken() {

        String token = generateValidToken();

        String email = jwtService.extractEmail(token);

        assertEquals("satish@example.com", email);
    }

    @Test
    void testExtractRoleFromValidToken() {

        String token = generateValidToken();

        String role = jwtService.extractRole(token);

        assertEquals("DRIVER", role);
    }

    @Test
    void testExtractClaimsFromValidToken() {

        String token = generateValidToken();

        Claims claims = jwtService.extractClaims(token);

        assertNotNull(claims);
        assertEquals("satish@example.com", claims.getSubject());
        assertEquals("DRIVER", claims.get("role", String.class));
        assertNotNull(claims.getExpiration());
    }

    @Test
    void testValidTokenReturnsTrue() {

        String token = generateValidToken();

        assertTrue(jwtService.isTokenValid(token));
    }

    @Test
    void testExpiredTokenReturnsFalse() {

        String token = generateToken(
                "satish@example.com",
                "DRIVER",
                new Date(System.currentTimeMillis() - 60 * 1000)
        );

        assertFalse(jwtService.isTokenValid(token));
    }

    @Test
    void testTokenWithoutExpirationReturnsFalse() {

        String token = Jwts.builder()
                .subject("satish@example.com")
                .claim("role", "DRIVER")
                .issuedAt(new Date())
                .signWith(key)
                .compact();

        assertFalse(jwtService.isTokenValid(token));
    }

    @Test
    void testMalformedTokenReturnsFalse() {

        assertFalse(jwtService.isTokenValid("invalid.jwt.token"));
    }

    @Test
    void testEmptyTokenReturnsFalse() {

        assertFalse(jwtService.isTokenValid(""));
    }

    @Test
    void testNullTokenReturnsFalse() {

        assertFalse(jwtService.isTokenValid(null));
    }

    @Test
    void testTokenSignedWithWrongSecretReturnsFalse() {

        SecretKey wrongKey = Keys.hmacShaKeyFor(
                "anotherSecretKeyForTestingJwtAuthentication2026"
                        .getBytes(StandardCharsets.UTF_8)
        );

        String token = Jwts.builder()
                .subject("satish@example.com")
                .claim("role", "DRIVER")
                .issuedAt(new Date())
                .expiration(
                        new Date(System.currentTimeMillis() + 60000)
                )
                .signWith(wrongKey)
                .compact();

        assertFalse(jwtService.isTokenValid(token));
    }

    // =====================================================
    // JWT AUTHENTICATION FILTER TESTS
    // =====================================================

    @Test
    void testFilterWithoutAuthorizationHeader() throws Exception {

        executeFilter(null);

        assertNull(
                SecurityContextHolder.getContext().getAuthentication()
        );
    }

    @Test
    void testFilterWithEmptyAuthorizationHeader() throws Exception {

        executeFilter("");

        assertNull(
                SecurityContextHolder.getContext().getAuthentication()
        );
    }

    @Test
    void testFilterWithNonBearerAuthorizationHeader()
            throws Exception {

        executeFilter("Basic abc123");

        assertNull(
                SecurityContextHolder.getContext().getAuthentication()
        );
    }

    @Test
    void testFilterWithValidBearerToken() throws Exception {

        String token = generateValidToken();

        executeFilter("Bearer " + token);

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        assertNotNull(authentication);
        assertEquals("satish@example.com", authentication.getPrincipal());
        assertTrue(authentication.isAuthenticated());
        assertTrue(
                authentication.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority().equals("ROLE_DRIVER"))
        );
    }

    @Test
    void testFilterWithPassengerRole() throws Exception {

        String token = generateToken(
                "passenger@example.com",
                "PASSENGER",
                new Date(System.currentTimeMillis() + 60000)
        );

        executeFilter("Bearer " + token);

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        assertNotNull(authentication);
        assertEquals(
                "passenger@example.com",
                authentication.getPrincipal()
        );

        assertTrue(
                authentication.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority()
                                        .equals("ROLE_PASSENGER"))
        );
    }

    @Test
    void testFilterWithExpiredToken() throws Exception {

        String token = generateToken(
                "satish@example.com",
                "DRIVER",
                new Date(System.currentTimeMillis() - 60000)
        );

        executeFilter("Bearer " + token);

        assertNull(
                SecurityContextHolder.getContext().getAuthentication()
        );
    }

    @Test
    void testFilterWithMalformedToken() throws Exception {

        executeFilter("Bearer invalid.jwt.token");

        assertNull(
                SecurityContextHolder.getContext().getAuthentication()
        );
    }

    @Test
    void testFilterWithWrongSignatureToken() throws Exception {

        SecretKey wrongKey = Keys.hmacShaKeyFor(
                "anotherSecretKeyForTestingJwtAuthentication2026"
                        .getBytes(StandardCharsets.UTF_8)
        );

        String token = Jwts.builder()
                .subject("satish@example.com")
                .claim("role", "DRIVER")
                .issuedAt(new Date())
                .expiration(
                        new Date(System.currentTimeMillis() + 60000)
                )
                .signWith(wrongKey)
                .compact();

        executeFilter("Bearer " + token);

        assertNull(
                SecurityContextHolder.getContext().getAuthentication()
        );
    }

    @Test
    void testFilterWithBlankBearerToken() throws Exception {

        executeFilter("Bearer ");

        assertNull(
                SecurityContextHolder.getContext().getAuthentication()
        );
    }

    @Test
    void testFilterWithRoleAlreadyContainingRolePrefix()
            throws Exception {

        String token = generateToken(
                "satish@example.com",
                "ROLE_DRIVER",
                new Date(System.currentTimeMillis() + 60000)
        );

        executeFilter("Bearer " + token);

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        assertNotNull(authentication);

        // Current filter always adds ROLE_ to the supplied role.
        assertTrue(
                authentication.getAuthorities()
                        .stream()
                        .anyMatch(authority ->
                                authority.getAuthority()
                                        .equals("ROLE_ROLE_DRIVER"))
        );
    }
}
