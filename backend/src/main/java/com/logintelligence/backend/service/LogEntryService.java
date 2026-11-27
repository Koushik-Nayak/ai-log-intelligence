package com.logintelligence.backend.service;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.logintelligence.backend.dto.LogRequest;
import com.logintelligence.backend.dto.LogResponse;
import com.logintelligence.backend.entity.LogEntry;
import com.logintelligence.backend.entity.MonitoredService;
import com.logintelligence.backend.enums.LogLevel;
import com.logintelligence.backend.exception.ResourceNotFoundException;
import com.logintelligence.backend.repository.LogEntryRepository;
import com.logintelligence.backend.repository.MonitoredServiceRepository;

@Service
@Transactional
public class LogEntryService {

    private final LogEntryRepository logRepository;
    private final MonitoredServiceRepository serviceRepository;

    public LogEntryService(
            LogEntryRepository logRepository,
            MonitoredServiceRepository serviceRepository) {

        this.logRepository = logRepository;
        this.serviceRepository = serviceRepository;
    }

    // Receive and store an application log
    public LogResponse ingestLog(LogRequest request) {

        MonitoredService service = serviceRepository
                .findById(request.getServiceId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Service not found with ID: "
                                + request.getServiceId()));

        LogEntry log = new LogEntry();

        log.setService(service);
        log.setLevel(request.getLevel());
        log.setMessage(request.getMessage());
        log.setTimestamp(request.getTimestamp());
        log.setTraceId(request.getTraceId());
        log.setMetadata(request.getMetadata());

        LogEntry savedLog = logRepository.save(log);

        return mapToResponse(savedLog);
    }

    // Retrieve logs with filtering and pagination
    @Transactional(readOnly = true)
    public Page<LogResponse> getAllLogs(
            UUID serviceId, LogLevel level,
            int page, int size) {

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Order.desc("timestamp"),
                        Sort.Order.desc("id")
                )
        );

        Page<LogEntry> logs;

        if (serviceId != null && level != null) {

            logs = logRepository.findByService_IdAndLevel(
                    serviceId, level, pageable);

        } else if (serviceId != null) {

            logs = logRepository.findByService_Id(
                    serviceId, pageable);

        } else if (level != null) {

            logs = logRepository.findByLevel(
                    level, pageable);

        } else {

            logs = logRepository.findAll(pageable);
        }

        return logs.map(this::mapToResponse);
    }

    // Retrieve a specific log by ID
    @Transactional(readOnly = true)
    public LogResponse getLogById(UUID id) {

        LogEntry log = logRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Log not found with ID: " + id));

        return mapToResponse(log);
    }

    // Search logs using a keyword
    @Transactional(readOnly = true)
    public Page<LogResponse> searchLogs(
            String keyword, int page, int size) {

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Order.desc("timestamp"),
                        Sort.Order.desc("id")
                )
        );

        return logRepository
                .findByMessageContainingIgnoreCase(
                        keyword, pageable)
                .map(this::mapToResponse);
    }

    // Convert entity into response DTO
    private LogResponse mapToResponse(LogEntry log) {

        return new LogResponse(
                log.getId(),
                log.getService().getId(),
                log.getService().getServiceName(),
                log.getLevel(),
                log.getMessage(),
                log.getTimestamp(),
                log.getReceivedAt(),
                log.getTraceId(),
                log.getMetadata()
        );
    }
}