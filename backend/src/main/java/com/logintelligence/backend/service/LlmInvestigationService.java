
package com.logintelligence.backend.service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.logintelligence.backend.dto.IncidentEvidence;
import com.logintelligence.backend.dto.InvestigationContext;
import com.logintelligence.backend.dto.InvestigationResult;
import com.logintelligence.backend.dto.LlmInvestigationRequest;
import com.logintelligence.backend.dto.LlmInvestigationResponse;

@Service
public class LlmInvestigationService {

    private final AiIntegrationService aiIntegrationService;

    public LlmInvestigationService(
            AiIntegrationService aiIntegrationService) {

        this.aiIntegrationService = aiIntegrationService;
    }

    public InvestigationResult investigate(
            InvestigationContext context) {

        List<IncidentEvidence> allEvidence = new ArrayList<>();

        allEvidence.addAll(context.incidentEvidence());
        allEvidence.addAll(context.historicalEvidence());

        Map<String, IncidentEvidence> evidenceMapping =
                new LinkedHashMap<>();

        List<LlmInvestigationRequest.Evidence> requestEvidence =
                new ArrayList<>();

        for (IncidentEvidence evidence : allEvidence) {

            if (requestEvidence.size() >= 15) {
                break;
            }

            if (evidence.message() == null
                    || evidence.message().isBlank()
                    || evidence.message().length() > 1000) {
                continue;
            }

            String evidenceId =
                    "LOG-" + (requestEvidence.size() + 1);

            evidenceMapping.put(evidenceId, evidence);

            requestEvidence.add(
                    new LlmInvestigationRequest.Evidence(
                            evidenceId,
                            evidence.level(),
                            evidence.message(),
                            evidence.source(),
                            evidence.similarity()
                    )
            );
        }

        if (requestEvidence.isEmpty()) {
            throw new IllegalStateException(
                    "No evidence available for LLM investigation"
            );
        }

        LlmInvestigationRequest request =
                new LlmInvestigationRequest(
                        context.title(),
                        context.severity(),
                        context.totalIncidentLogs(),
                        requestEvidence
                );

        LlmInvestigationResponse response =
                aiIntegrationService.investigateIncident(request);

        List<IncidentEvidence> selectedEvidence =
                new ArrayList<>();

        for (String evidenceId : response.evidenceIds()) {

            IncidentEvidence evidence =
                    evidenceMapping.get(evidenceId);

            if (evidence == null) {
                throw new IllegalStateException(
                        "LLM returned an invalid evidence reference"
                );
            }

            if (!selectedEvidence.contains(evidence)) {
                selectedEvidence.add(evidence);
            }
        }

        if (selectedEvidence.isEmpty()) {
            throw new IllegalStateException(
                    "LLM returned no valid supporting evidence"
            );
        }

        return new InvestigationResult(
                response.possibleCause(),
                response.recommendations(),
                selectedEvidence,
                response.modelName()
        );
    }
}
