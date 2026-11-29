
package com.ridesharing.auth.security;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import org.junit.jupiter.api.AfterEach;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;

import com.ridesharing.auth.service.JWTService;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

class JwtSecurityTests {

    private JWTService jwtService;

    private JwtAuthenticationFilter jwtAuthenticationFilter;

    private static final String SECRET =
            "test-jwt-secret-for-auth-unit-tests-only-2026";

    @BeforeEach
    void setUp() {

        jwtService = new JWTService(SECRET);

        jwtAuthenticationFilter =
                new JwtAuthenticationFilter(jwtService);

        SecurityContextHolder.clearContext();
    }

    @AfterEach
    void tearDown() {

        SecurityContextHolder.clearContext();
    }

    // ==========================================
    // JWT GENERATION TESTS
    // ==========================================

    @Test
    void testGenerateTokenSuccessfully() {

        String token = jwtService.generateToken(
                "satish@gmail.com",
                "PASSENGER"
        );

        assertNotNull(token);
        assertFalse(token.isBlank());
    }

    @Test
    void testExtractEmailFromToken() {

        String token = jwtService.generateToken(
                "satish@gmail.com",
                "PASSENGER"
        );

        String email = jwtService.extractEmail(token);

        assertEquals("satish@gmail.com", email);
    }

    @Test
    void testExtractRoleFromToken() {

        String token = jwtService.generateToken(
                "satish@gmail.com",
                "DRIVER"
        );

        String role = jwtService.extractClaims(token)
                .get("role", String.class);

        assertEquals("DRIVER", role);
    }

    // ==========================================
    // JWT VALIDATION TESTS
    // ==========================================

    @Test
    void testValidToken() {

        String token = jwtService.generateToken(
                "satish@gmail.com",
                "PASSENGER"
        );

        assertTrue(jwtService.isTokenValid(token));
    }

    @Test
    void testInvalidToken() {

        assertFalse(jwtService.isTokenValid("invalid-token"));
    }

    @Test
    void testNullToken() {

        assertFalse(jwtService.isTokenValid(null));
    }

    @Test
    void testExpiredToken() {

        var key = Keys.hmacShaKeyFor(
                SECRET.getBytes(StandardCharsets.UTF_8)
        );

        String expiredToken = Jwts.builder()
                .subject("satish@gmail.com")
                .claim("role", "PASSENGER")
                .issuedAt(new Date(System.currentTimeMillis() - 10000))
                .expiration(new Date(System.currentTimeMillis() - 1000))
                .signWith(key)
                .compact();

        assertFalse(jwtService.isTokenValid(expiredToken));
    }

    @Test
    void testTamperedToken() {

        String token = jwtService.generateToken(
                "satish@gmail.com",
                "PASSENGER"
        );

        String tamperedToken = token + "tampered";

        assertFalse(jwtService.isTokenValid(tamperedToken));
    }

    // ==========================================
    // JWT FILTER TESTS
    // ==========================================

    @Test
    void testFilterAuthenticatesValidToken() throws Exception {

        String token = jwtService.generateToken(
                "satish@gmail.com",
                "PASSENGER"
        );

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        MockHttpServletResponse response =
                new MockHttpServletResponse();

        request.addHeader("Authorization", "Bearer " + token);

        MockFilterChain filterChain = new MockFilterChain();

        jwtAuthenticationFilter.doFilter(
                request,
                response,
                filterChain
        );

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        assertNotNull(authentication);

        assertEquals(
                "satish@gmail.com",
                authentication.getPrincipal()
        );

        assertTrue(
                authentication.getAuthorities().contains(
                        new SimpleGrantedAuthority("ROLE_PASSENGER")
                )
        );
    }

    @Test
    void testFilterAuthenticatesDriverRole() throws Exception {

        String token = jwtService.generateToken(
                "driver@gmail.com",
                "DRIVER"
        );

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        MockHttpServletResponse response =
                new MockHttpServletResponse();

        request.addHeader("Authorization", "Bearer " + token);

        MockFilterChain filterChain = new MockFilterChain();

        jwtAuthenticationFilter.doFilter(
                request,
                response,
                filterChain
        );

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        assertNotNull(authentication);

        assertEquals("driver@gmail.com", authentication.getName());

        assertTrue(
                authentication.getAuthorities().contains(
                        new SimpleGrantedAuthority("ROLE_DRIVER")
                )
        );
    }

    @Test
    void testFilterContinuesWithoutAuthorizationHeader() throws Exception {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        MockHttpServletResponse response =
                new MockHttpServletResponse();

        MockFilterChain filterChain = new MockFilterChain();

        jwtAuthenticationFilter.doFilter(
                request,
                response,
                filterChain
        );

        assertNull(
                SecurityContextHolder.getContext().getAuthentication()
        );

        assertSame(request, filterChain.getRequest());
    }

    @Test
    void testFilterContinuesWithInvalidToken() throws Exception {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        MockHttpServletResponse response =
                new MockHttpServletResponse();

        request.addHeader("Authorization", "Bearer invalid-token");

        MockFilterChain filterChain = new MockFilterChain();

        jwtAuthenticationFilter.doFilter(
                request,
                response,
                filterChain
        );

        assertNull(
                SecurityContextHolder.getContext().getAuthentication()
        );

        assertSame(request, filterChain.getRequest());
    }

    @Test
    void testFilterIgnoresNonBearerAuthorizationHeader() throws Exception {

        MockHttpServletRequest request =
                new MockHttpServletRequest();

        MockHttpServletResponse response =
                new MockHttpServletResponse();

        request.addHeader("Authorization", "Basic abc123");

        MockFilterChain filterChain = new MockFilterChain();

        jwtAuthenticationFilter.doFilter(
                request,
                response,
                filterChain
        );

        assertNull(
                SecurityContextHolder.getContext().getAuthentication()
        );

        assertSame(request, filterChain.getRequest());
    }
}
