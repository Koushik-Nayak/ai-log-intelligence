
package com.logintelligence.backend.dto;

import java.time.Instant;
import java.util.UUID;

public record IncidentEvidence(
        UUID logId,
        String level,
        String message,
        Instant timestamp,
        String source,
        Double similarity
) {
}
