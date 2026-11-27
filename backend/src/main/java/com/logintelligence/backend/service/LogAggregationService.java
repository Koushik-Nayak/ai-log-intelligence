package com.logintelligence.backend.service;

import java.time.Instant;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.logintelligence.backend.dto.LogStatistics;
import com.logintelligence.backend.enums.LogLevel;
import com.logintelligence.backend.exception.ResourceNotFoundException;
import com.logintelligence.backend.repository.LogEntryRepository;
import com.logintelligence.backend.repository.MonitoredServiceRepository;

@Service
public class LogAggregationService {

    private final LogEntryRepository logRepository;
    private final MonitoredServiceRepository serviceRepository;

    public LogAggregationService(
            LogEntryRepository logRepository,
            MonitoredServiceRepository serviceRepository) {

        this.logRepository = logRepository;
        this.serviceRepository = serviceRepository;
    }

    @Transactional(readOnly = true)
    public LogStatistics aggregateLogs(
            UUID serviceId,
            Instant windowStart) {

        if (serviceId == null || windowStart == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Service ID and window start are required");
        }

        if (!serviceRepository.existsById(serviceId)) {
            throw new ResourceNotFoundException(
                    "Service not found with ID: " + serviceId);
        }

        Instant windowEnd = windowStart.plusSeconds(60);

        return logRepository.getLogStatistics(
                serviceId,
                windowStart,
                windowEnd,
                LogLevel.ERROR,
                LogLevel.WARN);
    }
}