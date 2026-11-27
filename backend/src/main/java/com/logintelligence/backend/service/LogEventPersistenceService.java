package com.logintelligence.backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.logintelligence.backend.dto.LogEvent;
import com.logintelligence.backend.entity.LogEntry;
import com.logintelligence.backend.entity.MonitoredService;
import com.logintelligence.backend.exception.ResourceNotFoundException;
import com.logintelligence.backend.repository.LogEntryRepository;
import com.logintelligence.backend.repository.MonitoredServiceRepository;

@Service
public class LogEventPersistenceService {

    private static final Logger logger =
            LoggerFactory.getLogger(LogEventPersistenceService.class);

    private final LogEntryRepository logRepository;
    private final MonitoredServiceRepository serviceRepository;

    public LogEventPersistenceService(
            LogEntryRepository logRepository,
            MonitoredServiceRepository serviceRepository) {

        this.logRepository = logRepository;
        this.serviceRepository = serviceRepository;
    }

    @Transactional
    public void persistLogEvent(LogEvent event) {

        if (event == null
                || event.getEventId() == null
                || event.getServiceId() == null
                || event.getLevel() == null
                || event.getTimestamp() == null
                || event.getMessage() == null
                || event.getMessage().isBlank()
                || event.getMessage().length() > 10000
                || (event.getTraceId() != null
                    && event.getTraceId().length() > 100)) {

            throw new IllegalArgumentException(
                    "Invalid log event");
        }

        // Prevent duplicate log entries
        if (logRepository.existsByEventId(event.getEventId())) {

            logger.info(
                    "Duplicate log event skipped: {}",
                    event.getEventId());

            return;
        }

        // Find the monitored application
        MonitoredService service = serviceRepository
                .findById(event.getServiceId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Service not found with ID: "
                                + event.getServiceId()));

        // Convert Kafka event into database entity
        LogEntry logEntry = new LogEntry();

        logEntry.setEventId(event.getEventId());
        logEntry.setService(service);
        logEntry.setLevel(event.getLevel());
        logEntry.setMessage(event.getMessage());
        logEntry.setTimestamp(event.getTimestamp());
        logEntry.setTraceId(event.getTraceId());
        logEntry.setMetadata(event.getMetadata());

        // Store in PostgreSQL
        logRepository.saveAndFlush(logEntry);
    }
}