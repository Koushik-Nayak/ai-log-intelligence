package com.logintelligence.backend.dto;

public class LogStatistics {

    private final long totalLogs;
    private final long errorCount;
    private final long warningCount;

    public LogStatistics(
            long totalLogs,
            long errorCount,
            long warningCount) {

        this.totalLogs = totalLogs;
        this.errorCount = errorCount;
        this.warningCount = warningCount;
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
}