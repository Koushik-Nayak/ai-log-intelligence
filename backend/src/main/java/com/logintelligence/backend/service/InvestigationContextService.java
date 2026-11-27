
package com.logintelligence.backend.service;

import java.util.List;
import java.util.UUID;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.logintelligence.backend.dto.EmbeddingResponse;
import com.logintelligence.backend.dto.IncidentEvidence;
import com.logintelligence.backend.dto.IncidentResponse;
import com.logintelligence.backend.dto.InvestigationContext;
import com.logintelligence.backend.repository.IncidentEvidenceRepository;
import com.logintelligence.backend.repository.LogEmbeddingRepository;

@Service
public class InvestigationContextService {

    private final IncidentManagementService incidentManagementService;
    private final IncidentEvidenceRepository incidentEvidenceRepository;
    private final LogEmbeddingRepository logEmbeddingRepository;
    private final AiIntegrationService aiIntegrationService;

    public InvestigationContextService(
            IncidentManagementService incidentManagementService,
            IncidentEvidenceRepository incidentEvidenceRepository,
            LogEmbeddingRepository logEmbeddingRepository,
            AiIntegrationService aiIntegrationService) {

        this.incidentManagementService = incidentManagementService;
        this.incidentEvidenceRepository = incidentEvidenceRepository;
        this.logEmbeddingRepository = logEmbeddingRepository;
        this.aiIntegrationService = aiIntegrationService;
    }

    public InvestigationContext buildContext(UUID incidentId) {

        IncidentResponse incident =
                incidentManagementService.getIncidentById(incidentId);

        List<IncidentEvidence> incidentLogs =
                incidentEvidenceRepository.findIncidentEvidence(
                        incidentId, 100);

        List<IncidentEvidence> directEvidence =
                selectDistinctEvidence(incidentLogs, 10);

        StringBuilder searchQuery = new StringBuilder();

        searchQuery.append(incident.getTitle());

        for (IncidentEvidence evidence : directEvidence) {
            searchQuery.append(". ")
                       .append(evidence.message());
        }

        String query = searchQuery.toString();

        if (query.length() > 1000) {
            query = query.substring(0, 1000);
        }

        EmbeddingResponse embedding =
                aiIntegrationService.generateEmbedding(query);

        List<IncidentEvidence> historicalLogs =
                logEmbeddingRepository.findHistoricalEvidence(
                        embedding.getEmbedding(),
                        embedding.getModelName(),
                        incident.getServiceId(),
                        incidentId,
                        incident.getFirstSeen(),
                        100
                );

        List<IncidentEvidence> historicalEvidence =
                selectDistinctEvidence(historicalLogs, 5);

        return new InvestigationContext(
                incident.getId(),
                incident.getServiceId(),
                incident.getServiceName(),
                incident.getTitle(),
                incident.getDescription(),
                incident.getSeverity().name(),
                incident.getStatus().name(),
                incident.getFirstSeen(),
                incident.getLastSeen(),
                incident.getLogCount(),
                directEvidence,
                historicalEvidence
        );
    }

    private List<IncidentEvidence> selectDistinctEvidence(
            List<IncidentEvidence> evidenceList,
            int limit) {

        List<IncidentEvidence> selected = new ArrayList<>();
        Set<String> seenMessages = new HashSet<>();

        for (IncidentEvidence evidence : evidenceList) {

            String key = evidence.level()
                    + "|" + evidence.message().trim();

            if (seenMessages.add(key)) {

                selected.add(evidence);

                if (selected.size() >= limit) {
                    break;
                }
            }
        }

        return selected;
    }
}
