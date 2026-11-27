package com.logintelligence.backend.entity;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.*;

@Entity
@Table(name = "incident_logs",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_incident_log",
            columnNames = {"incident_id", "log_id"}
        )
    },
    indexes = {
        @Index(
            name = "idx_incident_logs_incident",
            columnList = "incident_id"
        ),
        @Index(
            name = "idx_incident_logs_log",
            columnList = "log_id"
        )
    }
)
public class IncidentLog {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "incident_id", nullable = false)
    private Incident incident;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "log_id", nullable = false)
    private LogEntry log;

    @Column(name = "linked_at", nullable = false, updatable = false)
    private Instant linkedAt;

    public IncidentLog() {
    }

    @PrePersist
    public void prePersist() {
        if (linkedAt == null) {
            linkedAt = Instant.now();
        }
    }

    public UUID getId() {
        return id;
    }

    public Incident getIncident() {
        return incident;
    }

    public void setIncident(Incident incident) {
        this.incident = incident;
    }

    public LogEntry getLog() {
        return log;
    }

    public void setLog(LogEntry log) {
        this.log = log;
    }

    public Instant getLinkedAt() {
        return linkedAt;
    }
}