package com.logintelligence.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

public class AnomalyDetectionRequest {

    @NotNull(message = "Total logs is required")
    @Positive(message = "Total logs must be greater than zero")
    @JsonProperty("total_logs")
    private Integer totalLogs;

    @NotNull(message = "Error count is required")
    @PositiveOrZero(message = "Error count cannot be negative")
    @JsonProperty("error_count")
    private Integer errorCount;

    @NotNull(message = "Warning count is required")
    @PositiveOrZero(message = "Warning count cannot be negative")
    @JsonProperty("warning_count")
    private Integer warningCount;

    public AnomalyDetectionRequest() {
    }

    public AnomalyDetectionRequest(
            Integer totalLogs,
            Integer errorCount,
            Integer warningCount) {

        this.totalLogs = totalLogs;
        this.errorCount = errorCount;
        this.warningCount = warningCount;
    }

    public Integer getTotalLogs() {
        return totalLogs;
    }

    public void setTotalLogs(Integer totalLogs) {
        this.totalLogs = totalLogs;
    }

    public Integer getErrorCount() {
        return errorCount;
    }

    public void setErrorCount(Integer errorCount) {
        this.errorCount = errorCount;
    }

    public Integer getWarningCount() {
        return warningCount;
    }

    public void setWarningCount(Integer warningCount) {
        this.warningCount = warningCount;
    }
}