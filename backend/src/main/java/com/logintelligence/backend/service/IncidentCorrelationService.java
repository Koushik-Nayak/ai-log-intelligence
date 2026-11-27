package com.logintelligence.backend.service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.logintelligence.backend.dto.IncidentResponse;
import com.logintelligence.backend.entity.AnomalyResult;
import com.logintelligence.backend.entity.Incident;
import com.logintelligence.backend.entity.IncidentLog;
import com.logintelligence.backend.entity.LogEntry;
import com.logintelligence.backend.enums.IncidentSeverity;
import com.logintelligence.backend.enums.IncidentStatus;
import com.logintelligence.backend.enums.LogLevel;
import com.logintelligence.backend.exception.ResourceNotFoundException;
import com.logintelligence.backend.repository.AnomalyResultRepository;
import com.logintelligence.backend.repository.IncidentLogRepository;
import com.logintelligence.backend.repository.IncidentRepository;
import com.logintelligence.backend.repository.LogEntryRepository;

@Service
public class IncidentCorrelationService {

    private static final long CORRELATION_WINDOW_SECONDS = 300;

    private final IncidentRepository incidentRepository;
    private final IncidentLogRepository incidentLogRepository;
    private final LogEntryRepository logRepository;
    private final AnomalyResultRepository anomalyRepository;

    public IncidentCorrelationService(
            IncidentRepository incidentRepository,
            IncidentLogRepository incidentLogRepository,
            LogEntryRepository logRepository,
            AnomalyResultRepository anomalyRepository) {

        this.incidentRepository = incidentRepository;
        this.incidentLogRepository = incidentLogRepository;
        this.logRepository = logRepository;
        this.anomalyRepository = anomalyRepository;
    }

    @Transactional
    public List<IncidentResponse> correlateAnomaly(UUID anomalyId) {

        AnomalyResult anomaly = anomalyRepository.findById(anomalyId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Anomaly result not found with ID: " + anomalyId));

        if (!anomaly.isAnomaly()) {
            return List.of();
        }

        List<LogEntry> candidateLogs =
                logRepository.findIncidentCandidateLogs(
                        anomaly.getService().getId(),
                        anomaly.getWindowStart(),
                        anomaly.getWindowEnd(),
                        List.of(LogLevel.ERROR, LogLevel.WARN));

        if (candidateLogs.isEmpty()) {
            return List.of();
        }

        Map<String, List<LogEntry>> groupedLogs =
                new LinkedHashMap<>();

        for (LogEntry log : candidateLogs) {

            String category = classifyLog(log.getMessage());

            groupedLogs
                    .computeIfAbsent(category, key -> new ArrayList<>())
                    .add(log);
        }

        Map<UUID, Incident> correlatedIncidents =
                new LinkedHashMap<>();

        for (Map.Entry<String, List<LogEntry>> entry
                : groupedLogs.entrySet()) {

            List<LogEntry> unlinkedLogs = new ArrayList<>();

            for (LogEntry log : entry.getValue()) {

                List<IncidentLog> existingLinks =
                        incidentLogRepository.findByLog_Id(
                                log.getId());

                if (existingLinks.isEmpty()) {

                    unlinkedLogs.add(log);

                } else {

                    for (IncidentLog existingLink : existingLinks) {

                        Incident existingIncident =
                                existingLink.getIncident();

                        correlatedIncidents.put(
                                existingIncident.getId(),
                                existingIncident);
                    }
                }
            }

            if (!unlinkedLogs.isEmpty()) {

                Incident incident = createOrUpdateIncident(
                        anomaly,
                        entry.getKey(),
                        unlinkedLogs);

                correlatedIncidents.put(
                        incident.getId(),
                        incident);
            }
        }

        return correlatedIncidents.values()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    private Incident createOrUpdateIncident(
            AnomalyResult anomaly,
            String category,
            List<LogEntry> logs) {

        Instant firstSeen = logs.get(0).getTimestamp();

        Instant lastSeen =
                logs.get(logs.size() - 1).getTimestamp();

        Instant cutoffTime =
                firstSeen.minusSeconds(CORRELATION_WINDOW_SECONDS);

        List<Incident> existingIncidents =
                incidentRepository
                    .findByService_IdAndStatusInAndLastSeenGreaterThanEqualOrderByLastSeenDesc(
                        anomaly.getService().getId(),
                        List.of(
                            IncidentStatus.OPEN,
                            IncidentStatus.INVESTIGATING),
                        cutoffTime);

        Incident incident = existingIncidents.stream()
                .filter(existing -> existing.getTitle().equals(category))
                .filter(existing ->
                        !existing.getFirstSeen().isAfter(
                            lastSeen.plusSeconds(
                                CORRELATION_WINDOW_SECONDS)))
                .findFirst()
                .orElse(null);

        IncidentSeverity severity =
                determineSeverity(logs, anomaly);

        if (incident == null) {

            incident = new Incident();

            incident.setService(anomaly.getService());
            incident.setTitle(category);
            incident.setDescription(
                    "Related application logs detected during "
                    + "an abnormal activity window.");
            incident.setSeverity(severity);
            incident.setStatus(IncidentStatus.OPEN);
            incident.setFirstSeen(firstSeen);
            incident.setLastSeen(lastSeen);

        } else {

            if (firstSeen.isBefore(incident.getFirstSeen())) {
                incident.setFirstSeen(firstSeen);
            }

            if (lastSeen.isAfter(incident.getLastSeen())) {
                incident.setLastSeen(lastSeen);
            }

            if (severity.ordinal() >
                    incident.getSeverity().ordinal()) {

                incident.setSeverity(severity);
            }
        }

        Incident savedIncident =
                incidentRepository.save(incident);

        for (LogEntry log : logs) {

            boolean alreadyLinked =
                    incidentLogRepository
                        .existsByIncident_IdAndLog_Id(
                            savedIncident.getId(),
                            log.getId());

            if (!alreadyLinked) {

                IncidentLog incidentLog = new IncidentLog();

                incidentLog.setIncident(savedIncident);
                incidentLog.setLog(log);

                incidentLogRepository.save(incidentLog);
            }
        }

        return savedIncident;
    }

    private String classifyLog(String message) {

        String text = message.toLowerCase(Locale.ROOT);

        if (text.contains("database")
                || text.contains("sql exception")
                || text.contains("sqlexception")
                || text.contains("connection pool")
                || text.contains("jdbc")) {

            return "Database Connectivity Incident";
        }

        if (text.contains("authentication")
                || text.contains("unauthorized")
                || text.contains("access denied")
                || text.contains("login failed")) {

            return "Authentication Incident";
        }

        if (text.contains("outofmemory")
                || text.contains("out of memory")
                || text.contains("heap space")) {

            return "Memory Resource Incident";
        }

        if (text.contains("payment")
                || text.contains("transaction")) {

            return "Transaction Processing Incident";
        }

        if (text.contains("timeout")
                || text.contains("timed out")) {

            return "Service Timeout Incident";
        }

        if (text.contains("connection refused")
                || text.contains("unavailable")) {

            return "Service Availability Incident";
        }

        String normalized = text.trim()
                .replaceAll("\\b\\d+\\b", "#")
                .replaceAll("\\s+", " ");

        String title = "Application Issue: " + normalized;

        return title.length() > 200
                ? title.substring(0, 200)
                : title;
    }

    private IncidentSeverity determineSeverity(
            List<LogEntry> logs,
            AnomalyResult anomaly) {

        long errorCount = logs.stream()
                .filter(log -> log.getLevel() == LogLevel.ERROR)
                .count();

        double errorRate =
                (double) errorCount / anomaly.getTotalLogs();

        if (errorCount >= 50 && errorRate >= 0.80) {
            return IncidentSeverity.CRITICAL;
        }

        if (errorCount >= 20 || errorRate >= 0.30) {
            return IncidentSeverity.HIGH;
        }

        if (errorCount > 0) {
            return IncidentSeverity.MEDIUM;
        }

        return IncidentSeverity.LOW;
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
}