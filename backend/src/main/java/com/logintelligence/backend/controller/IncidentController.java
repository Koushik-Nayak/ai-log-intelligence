package com.logintelligence.backend.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.logintelligence.backend.dto.IncidentResponse;
import com.logintelligence.backend.dto.IncidentStatusRequest;
import com.logintelligence.backend.dto.LogResponse;
import com.logintelligence.backend.enums.IncidentSeverity;
import com.logintelligence.backend.enums.IncidentStatus;
import com.logintelligence.backend.service.IncidentCorrelationService;
import com.logintelligence.backend.service.IncidentManagementService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/incidents")
public class IncidentController {

    private final IncidentCorrelationService correlationService;
    private final IncidentManagementService managementService;

    public IncidentController(
            IncidentCorrelationService correlationService,
            IncidentManagementService managementService) {

        this.correlationService = correlationService;
        this.managementService = managementService;
    }

    @PostMapping("/correlate/{anomalyId}")
    public ResponseEntity<List<IncidentResponse>> correlateAnomaly(
            @PathVariable("anomalyId") UUID anomalyId) {

        return ResponseEntity.ok(
                correlationService.correlateAnomaly(anomalyId));
    }

    @GetMapping
    public ResponseEntity<Page<IncidentResponse>> getAllIncidents(

            @RequestParam(
                    name = "serviceId",
                    required = false) UUID serviceId,

            @RequestParam(
                    name = "status",
                    required = false) IncidentStatus status,

            @RequestParam(
                    name = "severity",
                    required = false) IncidentSeverity severity,

            @RequestParam(
                    name = "page",
                    defaultValue = "0") int page,

            @RequestParam(
                    name = "size",
                    defaultValue = "20") int size) {

        validatePagination(page, size);

        return ResponseEntity.ok(
                managementService.getAllIncidents(
                        serviceId,
                        status,
                        severity,
                        page,
                        size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<IncidentResponse> getIncidentById(
            @PathVariable("id") UUID id) {

        return ResponseEntity.ok(
                managementService.getIncidentById(id));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<IncidentResponse> updateIncidentStatus(

            @PathVariable("id") UUID id,

            @Valid @RequestBody IncidentStatusRequest request) {

        return ResponseEntity.ok(
                managementService.updateIncidentStatus(
                        id, request.getStatus()));
    }

    @GetMapping("/{id}/logs")
    public ResponseEntity<Page<LogResponse>> getIncidentLogs(

            @PathVariable("id") UUID id,

            @RequestParam(
                    name = "page",
                    defaultValue = "0") int page,

            @RequestParam(
                    name = "size",
                    defaultValue = "20") int size) {

        validatePagination(page, size);

        return ResponseEntity.ok(
                managementService.getIncidentLogs(
                        id, page, size));
    }

    private void validatePagination(int page, int size) {

        if (page < 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Page number cannot be negative");
        }

        if (size < 1 || size > 100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Page size must be between 1 and 100");
        }
    }
}