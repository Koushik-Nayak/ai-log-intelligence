
package com.logintelligence.backend.dto;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;

public record LlmInvestigationResponse(

    @JsonProperty("possible_cause")
    String possibleCause,

    List<String> recommendations,

    @JsonProperty("evidence_ids")
    List<String> evidenceIds,

    @JsonProperty("model_name")
    String modelName

) {
}
