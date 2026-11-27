package com.logintelligence.backend.dto;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

import com.logintelligence.backend.enums.LogLevel;

public class LogEvent {

    private UUID eventId;
    private UUID serviceId;
    private LogLevel level;
    private String message;
    private Instant timestamp;
    private String traceId;
    private Map<String, Object> metadata;

    public LogEvent() {
    }

    public LogEvent(UUID eventId, UUID serviceId,
            LogLevel level, String message,
            Instant timestamp, String traceId,
            Map<String, Object> metadata) {

        this.eventId = eventId;
        this.serviceId = serviceId;
        this.level = level;
        this.message = message;
        this.timestamp = timestamp;
        this.traceId = traceId;
        this.metadata = metadata;
    }

    public UUID getEventId() {
        return eventId;
    }

    public void setEventId(UUID eventId) {
        this.eventId = eventId;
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