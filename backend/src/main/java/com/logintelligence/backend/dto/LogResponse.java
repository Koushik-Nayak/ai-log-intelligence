package com.logintelligence.backend.dto;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

import com.logintelligence.backend.enums.LogLevel;

public class LogResponse {

    private UUID id;
    private UUID serviceId;
    private String serviceName;
    private LogLevel level;
    private String message;
    private Instant timestamp;
    private Instant receivedAt;
    private String traceId;
    private Map<String, Object> metadata;

    public LogResponse(UUID id, UUID serviceId,
            String serviceName, LogLevel level,
            String message, Instant timestamp,
            Instant receivedAt, String traceId,
            Map<String, Object> metadata) {

        this.id = id;
        this.serviceId = serviceId;
        this.serviceName = serviceName;
        this.level = level;
        this.message = message;
        this.timestamp = timestamp;
        this.receivedAt = receivedAt;
        this.traceId = traceId;
        this.metadata = metadata;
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

    public LogLevel getLevel() {
        return level;
    }

    public String getMessage() {
        return message;
    }

    public Instant getTimestamp() {
        return timestamp;
    }

    public Instant getReceivedAt() {
        return receivedAt;
    }

    public String getTraceId() {
        return traceId;
    }

    public Map<String, Object> getMetadata() {
        return metadata;
    }
}