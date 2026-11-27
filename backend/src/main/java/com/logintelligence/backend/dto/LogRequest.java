package com.logintelligence.backend.dto;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

import com.logintelligence.backend.enums.LogLevel;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class LogRequest {

    @NotNull(message = "Service ID is required")
    private UUID serviceId;

    @NotNull(message = "Log level is required")
    private LogLevel level;

    @NotBlank(message = "Log message is required")
    @Size(max = 10000, message = "Log message must not exceed 10000 characters")
    private String message;

    private Instant timestamp;

    @Size(max = 100, message = "Trace ID must not exceed 100 characters")
    private String traceId;

    private Map<String, Object> metadata;

    public LogRequest() {
    }

    public UUID getServiceId() {
        return serviceId;
    }

    public void setServiceId(UUID serviceId) {
        this.serviceId = serviceId;
    }

    public LogLevel getLevel() {
        return level;
    }

    public void setLevel(LogLevel level) {
        this.level = level;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public Instant getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Instant timestamp) {
        this.timestamp = timestamp;
    }

    public String getTraceId() {
        return traceId;
    }

    public void setTraceId(String traceId) {
        this.traceId = traceId;
    }

    public Map<String, Object> getMetadata() {
        return metadata;
    }

    public void setMetadata(Map<String, Object> metadata) {
        this.metadata = metadata;
    }
}