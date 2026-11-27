
package com.logintelligence.backend.dto;

import java.util.List;

public record InvestigationResult(
        String possibleCause,
        List<String> recommendations,
        List<IncidentEvidence> evidence,
        String modelName
) {
}
