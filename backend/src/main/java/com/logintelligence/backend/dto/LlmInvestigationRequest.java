
package com.logintelligence.backend.dto;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;

public record LlmInvestigationRequest(

    String title,

    String severity,

    @JsonProperty("total_incident_logs")
    long totalIncidentLogs,

    List<Evidence> evidence

) {

    public record Evidence(

        @JsonProperty("evidence_id")
        String evidenceId,

        String level,

        String message,

        String source,

        Double similarity

    ) {
    }
}
