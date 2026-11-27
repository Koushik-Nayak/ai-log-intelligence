
package com.logintelligence.backend.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record InvestigationContext(
        UUID incidentId,
        UUID serviceId,
        String serviceName,
        String title,
        String description,
        String severity,
        String status,
        Instant firstSeen,
        Instant lastSeen,
        long totalIncidentLogs,
        List<IncidentEvidence> incidentEvidence,
        List<IncidentEvidence> historicalEvidence
) {
}
