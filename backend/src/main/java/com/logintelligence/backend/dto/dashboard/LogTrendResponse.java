
package com.logintelligence.backend.dto.dashboard;

import java.time.Instant;

public record LogTrendResponse(

        Instant timestamp,

        long totalLogs,

        long infoLogs,

        long warningLogs,

        long errorLogs,

        long debugLogs

) {
}
