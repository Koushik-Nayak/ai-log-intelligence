package com.logintelligence.backend.service;

import java.time.Instant;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.logintelligence.backend.dto.LogAcceptedResponse;
import com.logintelligence.backend.dto.LogEvent;
import com.logintelligence.backend.dto.LogRequest;
import com.logintelligence.backend.exception.ResourceNotFoundException;
import com.logintelligence.backend.kafka.LogEventProducer;
import com.logintelligence.backend.repository.MonitoredServiceRepository;

@Service
public class LogIngestionService {

    private final MonitoredServiceRepository serviceRepository;
    private final LogEventProducer logEventProducer;

    public LogIngestionService(
            MonitoredServiceRepository serviceRepository,
            LogEventProducer logEventProducer) {

        this.serviceRepository = serviceRepository;
        this.logEventProducer = logEventProducer;
    }

    public LogAcceptedResponse acceptLog(LogRequest request) {

        if (!serviceRepository.existsById(request.getServiceId())) {
            throw new ResourceNotFoundException(
                    "Service not found with ID: "
                            + request.getServiceId());
        }

        UUID eventId = UUID.randomUUID();

        Instant timestamp = request.getTimestamp() != null
                ? request.getTimestamp()
                : Instant.now();

        LogEvent event = new LogEvent(
                eventId,
                request.getServiceId(),
                request.getLevel(),
                request.getMessage(),
                timestamp,
                request.getTraceId(),
                request.getMetadata()
        );

        logEventProducer.publishLog(event);

        return new LogAcceptedResponse(
                eventId,
                "ACCEPTED",
                "Log accepted for processing",
                Instant.now()
        );
    }
}