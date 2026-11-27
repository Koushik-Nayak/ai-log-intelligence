
package com.logintelligence.backend.controller;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.logintelligence.backend.dto.LogAcceptedResponse;
import com.logintelligence.backend.dto.LogRequest;
import com.logintelligence.backend.dto.LogResponse;
import com.logintelligence.backend.enums.LogLevel;
import com.logintelligence.backend.service.IngestionApiKeyService;
import com.logintelligence.backend.service.LogEntryService;
import com.logintelligence.backend.service.LogIngestionService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/logs")
public class LogEntryController {

    private final LogEntryService logService;
    private final LogIngestionService logIngestionService;
    private final IngestionApiKeyService ingestionApiKeyService;

    public LogEntryController(
            LogEntryService logService,
            LogIngestionService logIngestionService,
            IngestionApiKeyService ingestionApiKeyService) {

        this.logService = logService;
        this.logIngestionService = logIngestionService;
        this.ingestionApiKeyService = ingestionApiKeyService;
    }

    // Receive and publish a new log to Kafka
    @PostMapping
    public ResponseEntity<LogAcceptedResponse> ingestLog(
            @Valid @RequestBody LogRequest request,
            Authentication authentication) {

        if (authentication == null
                || !authentication.isAuthenticated()) {

            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "Authentication required");
        }

        boolean ingestionClient = authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                        "ROLE_INGESTION".equals(
                                authority.getAuthority()));

        if (ingestionClient
                && !ingestionApiKeyService.isAllowedService(
                        request.getServiceId())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "API key is not authorized for this service");
        }

        return ResponseEntity.status(HttpStatus.ACCEPTED)
                .body(logIngestionService.acceptLog(request));
    }

    // Retrieve logs with filtering and pagination
    @GetMapping
    public ResponseEntity<Page<LogResponse>> getAllLogs(

            @RequestParam(name = "serviceId", required = false)
            UUID serviceId,

            @RequestParam(name = "level", required = false)
            LogLevel level,

            @RequestParam(name = "page", defaultValue = "0")
            int page,

            @RequestParam(name = "size", defaultValue = "20")
            int size) {

        validatePagination(page, size);

        return ResponseEntity.ok(
                logService.getAllLogs(serviceId, level, page, size));
    }

    // Retrieve a specific log by ID
    @GetMapping("/{id}")
    public ResponseEntity<LogResponse> getLogById(
            @PathVariable("id") UUID id) {

        return ResponseEntity.ok(logService.getLogById(id));
    }

    // Search logs using a keyword
    @GetMapping("/search")
    public ResponseEntity<Page<LogResponse>> searchLogs(

            @RequestParam("keyword") String keyword,

            @RequestParam(name = "page", defaultValue = "0")
            int page,

            @RequestParam(name = "size", defaultValue = "20")
            int size) {

        validatePagination(page, size);

        if (keyword.isBlank() || keyword.length() > 200) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Keyword must contain 1 to 200 characters");
        }

        return ResponseEntity.ok(
                logService.searchLogs(keyword.trim(), page, size));
    }

    // Validate pagination parameters
    private void validatePagination(int page, int size) {

        if (page < 0 || size < 1 || size > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Page must be non-negative and size must be between 1 and 100");
        }
    }
}
