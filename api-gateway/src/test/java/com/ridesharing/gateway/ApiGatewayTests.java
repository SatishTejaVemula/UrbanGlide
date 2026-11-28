package com.ridesharing.gateway;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cloud.gateway.route.Route;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;

import reactor.core.publisher.Mono;

@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.MOCK,
        properties = {
            "eureka.client.enabled=false",
            "spring.cloud.discovery.enabled=false",
            "spring.cloud.gateway.server.webflux.discovery.locator.enabled=false"
        }
)
class ApiGatewayTests {

    @Autowired
    private RouteLocator routeLocator;

    private List<Route> getRoutes() {

        List<Route> routes = routeLocator.getRoutes().collectList().block();

        assertNotNull(routes, "Gateway routes should not be null");

        return routes;
    }

    private Map<String, Route> getRoutesById() {

        return getRoutes()
                .stream()
                .collect(Collectors.toMap(
                        Route::getId,
                        Function.identity()
                ));
    }

    private boolean routeMatches(Route route, String path) {

        MockServerWebExchange exchange
                = MockServerWebExchange.from(
                        MockServerHttpRequest.get(path).build()
                );

        return Boolean.TRUE.equals(
                Mono.from(route.getPredicate().apply(exchange)).block()
        );
    }
    @Test
    void testGatewayApplicationStartsSuccessfully() {

        assertNotNull(routeLocator);

    }

    // ==========================================
    // ROUTE CONFIGURATION TESTS
    // ==========================================
    @Test
    void testAllFiveRoutesAreConfigured() {

        List<Route> routes = getRoutes();

        assertEquals(5, routes.size());

    }

    @Test
    void testAuthServiceRouteConfiguration() {

        Route route = getRoutesById().get("auth-service");

        assertNotNull(route);

        assertEquals("lb://AUTH-SERVICE", route.getUri().toString());

    }

    @Test
    void testUserServiceRouteConfiguration() {

        Route route = getRoutesById().get("user-service");

        assertNotNull(route);

        assertEquals("lb://USER-SERVICE", route.getUri().toString());

    }

    @Test
    void testRideServiceRouteConfiguration() {

        Route route = getRoutesById().get("ride-service");

        assertNotNull(route);

        assertEquals("lb://RIDE-SERVICE", route.getUri().toString());

    }

    @Test
    void testBookingServiceRouteConfiguration() {

        Route route = getRoutesById().get("booking-service");

        assertNotNull(route);

        assertEquals("lb://RIDE-SERVICE", route.getUri().toString());

    }

    @Test
    void testRideRequestServiceRouteConfiguration() {

        Route route = getRoutesById().get("ride-request-service");

        assertNotNull(route);

        assertEquals("lb://RIDE-SERVICE", route.getUri().toString());

    }

    // ==========================================
    // AUTH ROUTE TESTS
    // ==========================================
    @Test
    void testAuthRouteMatchesCorrectPath() {

        Route route = getRoutesById().get("auth-service");

        assertTrue(routeMatches(route, "/api/auth/login"));

        assertTrue(routeMatches(route, "/api/auth/register"));

        assertTrue(routeMatches(route, "/api/auth/test"));

    }

    // ==========================================
    // USER ROUTE TESTS
    // ==========================================
    @Test
    void testUserRouteMatchesCorrectPath() {

        Route route = getRoutesById().get("user-service");

        assertTrue(routeMatches(route, "/api/users/profile"));

        assertTrue(routeMatches(route, "/api/users/test"));

    }

    // ==========================================
    // RIDE ROUTE TESTS
    // ==========================================
    @Test
    void testRideRouteMatchesCorrectPath() {

        Route route = getRoutesById().get("ride-service");

        assertTrue(routeMatches(route, "/api/rides"));

        assertTrue(routeMatches(route, "/api/rides/1"));

    }

    // ==========================================
    // BOOKING ROUTE TESTS
    // ==========================================
    @Test
    void testBookingRouteMatchesCorrectPath() {

        Route route = getRoutesById().get("booking-service");

        assertTrue(routeMatches(route, "/api/bookings"));

        assertTrue(routeMatches(route, "/api/bookings/1"));

    }

    // ==========================================
    // RIDE REQUEST ROUTE TESTS
    // ==========================================
    @Test
    void testRideRequestRouteMatchesCorrectPath() {

        Route route = getRoutesById().get("ride-request-service");

        assertTrue(routeMatches(route, "/api/ride-requests"));

        assertTrue(routeMatches(route, "/api/ride-requests/1"));

    }

    // ==========================================
    // INVALID ROUTE TESTS
    // ==========================================
    @Test
    void testAuthRouteRejectsUnrelatedPath() {

        Route route = getRoutesById().get("auth-service");

        assertFalse(routeMatches(route, "/api/users/profile"));

    }

    @Test
    void testUserRouteRejectsUnrelatedPath() {

        Route route = getRoutesById().get("user-service");

        assertFalse(routeMatches(route, "/api/rides"));

    }

    @Test
    void testRideRouteRejectsUnrelatedPath() {

        Route route = getRoutesById().get("ride-service");

        assertFalse(routeMatches(route, "/api/bookings"));

    }

    @Test
    void testBookingRouteRejectsUnrelatedPath() {

        Route route = getRoutesById().get("booking-service");

        assertFalse(routeMatches(route, "/api/auth/login"));

    }

    @Test
    void testRideRequestRouteRejectsUnrelatedPath() {

        Route route = getRoutesById().get("ride-request-service");

        assertFalse(routeMatches(route, "/api/users/profile"));

    }

}
