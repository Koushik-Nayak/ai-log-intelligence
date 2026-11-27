package com.logintelligence.backend.dto;

import java.time.Instant;
import java.util.UUID;

public class ServiceResponse {

    private UUID id;
    private String serviceName;
    private String environment;
    private String description;
    private Instant createdAt;

    public ServiceResponse(UUID id, String serviceName,
            String environment, String description,
            Instant createdAt) {

        this.id = id;
        this.serviceName = serviceName;
        this.environment = environment;
        this.description = description;
        this.createdAt = createdAt;
    }

    public UUID getId() {
        return id;
    }

    public String getServiceName() {
        return serviceName;
    }

    public String getEnvironment() {
        return environment;
    }

    public String getDescription() {
        return description;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}