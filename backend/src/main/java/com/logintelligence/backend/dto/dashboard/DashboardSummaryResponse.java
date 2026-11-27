
package com.logintelligence.backend.dto.dashboard;

public record DashboardSummaryResponse(

        long totalLogs,

        long infoLogs,

        long warningLogs,

        long errorLogs,

        long debugLogs,

        long totalServices,

        long totalIncidents,

        long openIncidents,

        long investigatingIncidents,

        long resolvedIncidents,

        long detectedAnomalies

) {
}
