package com.logintelligence.backend.dto;

import java.time.Instant;
import java.util.UUID;

public class AnomalyResultResponse {

    private final UUID id;
    private final UUID serviceId;
    private final String serviceName;
    private final Instant windowStart;
    private final Instant windowEnd;
    private final long totalLogs;
    private final long errorCount;
    private final long warningCount;
    private final double errorRate;
    private final double warningRate;
    private final boolean anomaly;
    private final String classification;
    private final double anomalyScore;
    private final String modelName;
    private final String modelVersion;
    private final Instant createdAt;

    public AnomalyResultResponse(
            UUID id,
            UUID serviceId,
            String serviceName,
            Instant windowStart,
            Instant windowEnd,
            long totalLogs,
            long errorCount,
            long warningCount,
            double errorRate,
            double warningRate,
            boolean anomaly,
            double anomalyScore,
            String modelName,
            String modelVersion,
            Instant createdAt) {

        this.id = id;
        this.serviceId = serviceId;
        this.serviceName = serviceName;
        this.windowStart = windowStart;
        this.windowEnd = windowEnd;
        this.totalLogs = totalLogs;
        this.errorCount = errorCount;
        this.warningCount = warningCount;
        this.errorRate = errorRate;
        this.warningRate = warningRate;
        this.anomaly = anomaly;
        this.classification = anomaly ? "ANOMALY" : "NORMAL";
        this.anomalyScore = anomalyScore;
        this.modelName = modelName;
        this.modelVersion = modelVersion;
        this.createdAt = createdAt;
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

    public Instant getWindowStart() {
        return windowStart;
    }

    public Instant getWindowEnd() {
        return windowEnd;
    }

    public long getTotalLogs() {
        return totalLogs;
    }

    public long getErrorCount() {
        return errorCount;
    }

    public long getWarningCount() {
        return warningCount;
    }

    public double getErrorRate() {
        return errorRate;
    }

    public double getWarningRate() {
        return warningRate;
    }

    public boolean isAnomaly() {
        return anomaly;
    }

    public String getClassification() {
        return classification;
    }

    public double getAnomalyScore() {
        return anomalyScore;
    }

    public String getModelName() {
        return modelName;
    }

    public String getModelVersion() {
        return modelVersion;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}