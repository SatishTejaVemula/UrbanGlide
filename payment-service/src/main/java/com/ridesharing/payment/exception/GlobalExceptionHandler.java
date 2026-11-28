package com.ridesharing.payment.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {

	@ExceptionHandler(RuntimeException.class)
	public ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException ex) {

		String message = ex.getMessage() == null ? "An unexpected error occurred" : ex.getMessage();

		HttpStatus status = HttpStatus.BAD_REQUEST;

		if (message.contains("not authorized") || message.contains("Only passengers")) {
			status = HttpStatus.FORBIDDEN;
		} else if (message.contains("already been completed") || message.contains("Only pending payments")
				|| message.contains("Only successful payments")) {
			status = HttpStatus.CONFLICT;
		} else if (message.contains("not found")) {
			status = HttpStatus.NOT_FOUND;
		}

		Map<String, Object> response = Map.of("timestamp", LocalDateTime.now().toString(), "status", status.value(),
				"error", status.getReasonPhrase(), "message", message);

		return ResponseEntity.status(status).body(response);
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<Map<String, Object>> handleException(Exception ex) {

		Map<String, Object> response = Map.of("timestamp", LocalDateTime.now().toString(), "status", 500, "error",
				"Internal Server Error", "message", "An unexpected error occurred");

		return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
	}
}
