package com.ridesharing.payment.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import jakarta.servlet.http.HttpServletResponse;

@Configuration
public class SecurityConfig {

	private final JwtAuthenticationFilter jwtAuthenticationFilter;

	public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {

		this.jwtAuthenticationFilter = jwtAuthenticationFilter;
	}

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

		AuthenticationEntryPoint authenticationEntryPoint = (request, response, exception) -> {

			response.setStatus(HttpStatus.UNAUTHORIZED.value());
			response.setContentType("application/json");

			response.getWriter().write("{\"error\":\"Unauthorized\",\"message\":\"Valid Bearer token is required\"}");
		};

		AccessDeniedHandler accessDeniedHandler = (request, response, exception) -> {

			response.setStatus(HttpStatus.FORBIDDEN.value());
			response.setContentType("application/json");

			response.getWriter().write(
					"{\"error\":\"Forbidden\",\"message\":\"You do not have permission to access this resource\"}");
		};

		http.csrf(csrf -> csrf.disable())

				.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

				.exceptionHandling(exception -> exception.authenticationEntryPoint(authenticationEntryPoint)
						.accessDeniedHandler(accessDeniedHandler))

				.authorizeHttpRequests(auth -> auth

						.requestMatchers("/actuator/health", "/actuator/health/**", "/actuator/info").permitAll()

						.requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

						.requestMatchers("/api/payments/admin/**").hasRole("ADMIN")

						.anyRequest().authenticated())

				.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

		return http.build();
	}
}