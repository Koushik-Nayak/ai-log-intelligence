package com.logintelligence.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.logintelligence.backend.dto.AnomalyDetectionRequest;
import com.logintelligence.backend.dto.AnomalyDetectionResponse;
import com.logintelligence.backend.service.AiIntegrationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/anomalies")
public class AnomalyDetectionController {

    private final AiIntegrationService aiIntegrationService;

    public AnomalyDetectionController(
            AiIntegrationService aiIntegrationService) {

        this.aiIntegrationService = aiIntegrationService;
    }

    @PostMapping("/detect")
    public ResponseEntity<AnomalyDetectionResponse> detectAnomaly(
            @Valid @RequestBody AnomalyDetectionRequest request) {

        if ((long) request.getErrorCount() +
                request.getWarningCount() > request.getTotalLogs()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Error and warning counts cannot exceed total logs");
        }

        AnomalyDetectionResponse response =
                aiIntegrationService.detectAnomaly(request);

        return ResponseEntity.ok(response);
    }
}