
package com.logintelligence.backend.dto;

import java.time.Instant;
import java.util.UUID;

public record SemanticSearchResult(
        UUID logId,
        UUID serviceId,
        String serviceName,
        String level,
        String message,
        Instant timestamp,
        double similarity
) {
}
