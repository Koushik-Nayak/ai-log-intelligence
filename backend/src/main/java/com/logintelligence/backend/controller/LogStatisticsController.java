package com.logintelligence.backend.controller;

import java.time.Instant;
import java.util.UUID;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.logintelligence.backend.dto.LogStatistics;
import com.logintelligence.backend.service.LogAggregationService;

@RestController
@RequestMapping("/api/v1/logs/statistics")
public class LogStatisticsController {

    private final LogAggregationService logAggregationService;

    public LogStatisticsController(
            LogAggregationService logAggregationService) {

        this.logAggregationService = logAggregationService;
    }

    @GetMapping
    public ResponseEntity<LogStatistics> getStatistics(
            @RequestParam("serviceId") UUID serviceId,
            @RequestParam("windowStart")
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME)
            Instant windowStart) {

        LogStatistics statistics =
                logAggregationService.aggregateLogs(
                        serviceId, windowStart);

        return ResponseEntity.ok(statistics);
    }
}