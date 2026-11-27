package com.logintelligence.backend.controller;

import java.time.Instant;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.logintelligence.backend.dto.AnomalyResultResponse;
import com.logintelligence.backend.service.AnomalyAnalysisService;

@RestController
@RequestMapping("/api/v1/anomalies")
public class AnomalyAnalysisController {

    private final AnomalyAnalysisService anomalyAnalysisService;

    public AnomalyAnalysisController(
            AnomalyAnalysisService anomalyAnalysisService) {

        this.anomalyAnalysisService = anomalyAnalysisService;
    }

    @PostMapping("/analyze")
    public ResponseEntity<AnomalyResultResponse> analyzeWindow(

            @RequestParam("serviceId")
            UUID serviceId,

            @RequestParam("windowStart")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            Instant windowStart) {

        AnomalyResultResponse response =
                anomalyAnalysisService.analyzeWindow(
                        serviceId,
                        windowStart);

        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<Page<AnomalyResultResponse>> getAllResults(

            @RequestParam(
                    value = "serviceId",
                    required = false)
            UUID serviceId,

            @RequestParam(
                    value = "anomaly",
                    required = false)
            Boolean anomaly,

            @RequestParam(
                    value = "page",
                    defaultValue = "0")
            int page,

            @RequestParam(
                    value = "size",
                    defaultValue = "20")
            int size) {

        validatePagination(page, size);

        return ResponseEntity.ok(
                anomalyAnalysisService.getAllResults(
                        serviceId,
                        anomaly,
                        page,
                        size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AnomalyResultResponse> getResultById(
            @PathVariable("id") UUID id) {

        return ResponseEntity.ok(
                anomalyAnalysisService.getResultById(id));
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