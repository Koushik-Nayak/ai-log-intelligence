
package com.logintelligence.backend.service;

import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.logintelligence.backend.dto.AiAnalysisResponse;
import com.logintelligence.backend.dto.InvestigationContext;
import com.logintelligence.backend.dto.InvestigationResult;
import com.logintelligence.backend.entity.AiAnalysis;
import com.logintelligence.backend.entity.Incident;
import com.logintelligence.backend.exception.ResourceNotFoundException;
import com.logintelligence.backend.repository.AiAnalysisRepository;
import com.logintelligence.backend.repository.IncidentRepository;

@Service
public class AiAnalysisService {

    private static final Logger logger =
            LoggerFactory.getLogger(AiAnalysisService.class);

    private final InvestigationContextService contextService;

    private final LocalInvestigationService investigationService;

    private final LlmInvestigationService llmInvestigationService;

    private final AiAnalysisRepository analysisRepository;

    private final IncidentRepository incidentRepository;

    public AiAnalysisService(
            InvestigationContextService contextService,
            LocalInvestigationService investigationService,
            LlmInvestigationService llmInvestigationService,
            AiAnalysisRepository analysisRepository,
            IncidentRepository incidentRepository) {

        this.contextService = contextService;
        this.investigationService = investigationService;
        this.llmInvestigationService = llmInvestigationService;
        this.analysisRepository = analysisRepository;
        this.incidentRepository = incidentRepository;
    }

    public AiAnalysisResponse analyzeIncident(UUID incidentId) {

        return analyzeIncident(incidentId, "local");
    }

    public AiAnalysisResponse analyzeIncident(
            UUID incidentId, String mode) {

        if (!"local".equalsIgnoreCase(mode)
                && !"llm".equalsIgnoreCase(mode)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Investigation mode must be local or llm"
            );
        }

        Incident incident = incidentRepository
                .findById(incidentId)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Incident not found: " + incidentId));

        InvestigationContext context =
                contextService.buildContext(incidentId);

        InvestigationResult result;

        if ("llm".equalsIgnoreCase(mode)) {

            try {

                result = llmInvestigationService.investigate(context);

                logger.info(
                        "LLM investigation completed for incident {}",
                        incidentId
                );

            } catch (ResponseStatusException | IllegalStateException exception) {

                logger.warn(
                        "LLM investigation failed for incident {}. "
                        + "Using local fallback. Error type: {}",
                        incidentId,
                        exception.getClass().getSimpleName()
                );

                result = investigationService.investigate(context);
            }

        } else {

            result = investigationService.investigate(context);
        }

        AiAnalysis analysis = new AiAnalysis();

        analysis.setIncident(incident);

        analysis.setPossibleCause(result.possibleCause());

        analysis.setRecommendations(result.recommendations());

        analysis.setEvidence(result.evidence());

        analysis.setModelName(result.modelName());

        AiAnalysis savedAnalysis =
                analysisRepository.saveAndFlush(analysis);

        return mapToResponse(savedAnalysis);
    }

    public Page<AiAnalysisResponse> getIncidentAnalyses(
            UUID incidentId, int page, int size) {

        if (page < 0 || size < 1 || size > 100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid pagination parameters");
        }

        if (!incidentRepository.existsById(incidentId)) {

            throw new ResourceNotFoundException(
                    "Incident not found: " + incidentId);
        }

        PageRequest pageable = PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Order.desc("createdAt"),
                        Sort.Order.desc("id")
                )
        );

        return analysisRepository
                .findByIncident_Id(incidentId, pageable)
                .map(this::mapToResponse);
    }

    private AiAnalysisResponse mapToResponse(
            AiAnalysis analysis) {

        return new AiAnalysisResponse(
                analysis.getId(),
                analysis.getIncident().getId(),
                analysis.getPossibleCause(),
                analysis.getRecommendations(),
                analysis.getEvidence(),
                analysis.getModelName(),
                analysis.getCreatedAt()
        );
    }
}
