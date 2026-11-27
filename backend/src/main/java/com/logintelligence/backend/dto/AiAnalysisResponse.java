
package com.logintelligence.backend.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record AiAnalysisResponse(
        UUID id,
        UUID incidentId,
        String possibleCause,
        List<String> recommendations,
        List<IncidentEvidence> evidence,
        String modelName,
        Instant createdAt
) {
}
