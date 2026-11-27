package com.logintelligence.backend.dto;

import java.time.Instant;
import java.util.UUID;

public class LogAcceptedResponse {

    private final UUID eventId;
    private final String status;
    private final String message;
    private final Instant acceptedAt;

    public LogAcceptedResponse(UUID eventId, String status,
            String message, Instant acceptedAt) {

        this.eventId = eventId;
        this.status = status;
        this.message = message;
        this.acceptedAt = acceptedAt;
    }

    public UUID getEventId() {
        return eventId;
    }

    public String getStatus() {
        return status;
    }

    public String getMessage() {
        return message;
    }

    public Instant getAcceptedAt() {
        return acceptedAt;
    }
}