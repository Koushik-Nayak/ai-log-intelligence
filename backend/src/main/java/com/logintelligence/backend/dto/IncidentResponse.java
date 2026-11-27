package com.logintelligence.backend.dto;

import java.time.Instant;
import java.util.UUID;

import com.logintelligence.backend.enums.IncidentSeverity;
import com.logintelligence.backend.enums.IncidentStatus;

public class IncidentResponse {

    private final UUID id;
    private final UUID serviceId;
    private final String serviceName;
    private final String title;
    private final String description;
    private final IncidentSeverity severity;
    private final IncidentStatus status;
    private final Instant firstSeen;
    private final Instant lastSeen;
    private final Instant createdAt;
    private final Instant resolvedAt;
    private final long logCount;

    public IncidentResponse(
            UUID id,
            UUID serviceId,
            String serviceName,
            String title,
            String description,
            IncidentSeverity severity,
            IncidentStatus status,
            Instant firstSeen,
            Instant lastSeen,
            Instant createdAt,
            Instant resolvedAt,
            long logCount) {

        this.id = id;
        this.serviceId = serviceId;
        this.serviceName = serviceName;
        this.title = title;
        this.description = description;
        this.severity = severity;
        this.status = status;
        this.firstSeen = firstSeen;
        this.lastSeen = lastSeen;
        this.createdAt = createdAt;
        this.resolvedAt = resolvedAt;
        this.logCount = logCount;
    }

    public UUID getId() {
        return id;
    }

    public UUID getServiceId() {
        return serviceId;
    }

    public String getServiceName() {
        return serviceName;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public IncidentSeverity getSeverity() {
        return severity;
    }

    public IncidentStatus getStatus() {
        return status;
    }

    public Instant getFirstSeen() {
        return firstSeen;
    }

    public Instant getLastSeen() {
        return lastSeen;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getResolvedAt() {
        return resolvedAt;
    }

    public long getLogCount() {
        return logCount;
    }
}