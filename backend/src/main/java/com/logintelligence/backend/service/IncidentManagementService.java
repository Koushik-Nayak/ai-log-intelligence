package com.logintelligence.backend.service;

import java.time.Instant;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.logintelligence.backend.dto.IncidentResponse;
import com.logintelligence.backend.dto.LogResponse;
import com.logintelligence.backend.entity.Incident;
import com.logintelligence.backend.entity.LogEntry;
import com.logintelligence.backend.enums.IncidentSeverity;
import com.logintelligence.backend.enums.IncidentStatus;
import com.logintelligence.backend.exception.ResourceNotFoundException;
import com.logintelligence.backend.repository.IncidentLogRepository;
import com.logintelligence.backend.repository.IncidentRepository;

@Service
public class IncidentManagementService {

    private final IncidentRepository incidentRepository;
    private final IncidentLogRepository incidentLogRepository;

    public IncidentManagementService(
            IncidentRepository incidentRepository,
            IncidentLogRepository incidentLogRepository) {

        this.incidentRepository = incidentRepository;
        this.incidentLogRepository = incidentLogRepository;
    }

    @Transactional(readOnly = true)
    public Page<IncidentResponse> getAllIncidents(
            UUID serviceId,
            IncidentStatus status,
            IncidentSeverity severity,
            int page,
            int size) {

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Order.desc("lastSeen"),
                        Sort.Order.desc("id")));

        Page<Incident> incidents;

        if (severity != null &&
                (serviceId != null || status != null)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Severity filtering cannot currently be combined "
                    + "with service or status filtering");
        }

        if (serviceId != null && status != null) {

            incidents =
                    incidentRepository.findByService_IdAndStatus(
                            serviceId, status, pageable);

        } else if (serviceId != null) {

            incidents =
                    incidentRepository.findByService_Id(
                            serviceId, pageable);

        } else if (status != null) {

            incidents =
                    incidentRepository.findByStatus(
                            status, pageable);

        } else if (severity != null) {

            incidents =
                    incidentRepository.findBySeverity(
                            severity, pageable);

        } else {

            incidents = incidentRepository.findAll(pageable);
        }

        return incidents.map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public IncidentResponse getIncidentById(UUID incidentId) {

        Incident incident = findIncident(incidentId);

        return mapToResponse(incident);
    }

    @Transactional
    public IncidentResponse updateIncidentStatus(
            UUID incidentId,
            IncidentStatus newStatus) {

        Incident incident = findIncident(incidentId);

        if (newStatus == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Incident status is required");
        }

        IncidentStatus currentStatus = incident.getStatus();

        if (currentStatus == newStatus) {
            return mapToResponse(incident);
        }

        if (currentStatus == IncidentStatus.RESOLVED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A resolved incident cannot currently be reopened");
        }

        if (currentStatus == IncidentStatus.INVESTIGATING
                && newStatus == IncidentStatus.OPEN) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "An investigating incident cannot return to OPEN");
        }

        incident.setStatus(newStatus);

        if (newStatus == IncidentStatus.RESOLVED) {

            incident.setResolvedAt(Instant.now());

        } else {

            incident.setResolvedAt(null);
        }

        Incident updatedIncident =
                incidentRepository.save(incident);

        return mapToResponse(updatedIncident);
    }

    @Transactional(readOnly = true)
    public Page<LogResponse> getIncidentLogs(
            UUID incidentId,
            int page,
            int size) {

        findIncident(incidentId);

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Order.asc("log.timestamp"),
                        Sort.Order.asc("id")));

        return incidentLogRepository
                .findByIncident_Id(incidentId, pageable)
                .map(incidentLog ->
                        mapLogToResponse(incidentLog.getLog()));
    }

    private Incident findIncident(UUID incidentId) {

        return incidentRepository.findById(incidentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Incident not found with ID: " + incidentId));
    }

    private IncidentResponse mapToResponse(Incident incident) {

        long logCount =
                incidentLogRepository.countByIncident_Id(
                        incident.getId());

        return new IncidentResponse(
                incident.getId(),
                incident.getService().getId(),
                incident.getService().getServiceName(),
                incident.getTitle(),
                incident.getDescription(),
                incident.getSeverity(),
                incident.getStatus(),
                incident.getFirstSeen(),
                incident.getLastSeen(),
                incident.getCreatedAt(),
                incident.getResolvedAt(),
                logCount);
    }

    private LogResponse mapLogToResponse(LogEntry log) {

        return new LogResponse(
                log.getId(),
                log.getService().getId(),
                log.getService().getServiceName(),
                log.getLevel(),
                log.getMessage(),
                log.getTimestamp(),
                log.getReceivedAt(),
                log.getTraceId(),
                log.getMetadata());
    }
}