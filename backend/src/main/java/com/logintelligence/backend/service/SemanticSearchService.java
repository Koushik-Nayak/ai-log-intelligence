
package com.logintelligence.backend.service;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.logintelligence.backend.dto.EmbeddingResponse;
import com.logintelligence.backend.dto.SemanticSearchResult;
import com.logintelligence.backend.repository.LogEmbeddingRepository;

@Service
public class SemanticSearchService {

    private final AiIntegrationService aiIntegrationService;

    private final LogEmbeddingRepository logEmbeddingRepository;

    public SemanticSearchService(
            AiIntegrationService aiIntegrationService,
            LogEmbeddingRepository logEmbeddingRepository) {

        this.aiIntegrationService = aiIntegrationService;

        this.logEmbeddingRepository = logEmbeddingRepository;
    }


    // Existing search method for backward compatibility

    public List<SemanticSearchResult> search(
            String query,
            int limit) {

        return search(
                query,
                limit,
                null,
                null,
                null
        );
    }


    // Advanced semantic search with optional filters

    public List<SemanticSearchResult> search(
            String query,
            int limit,
            UUID serviceId,
            String level,
            Double minSimilarity) {

        // Validate search query

        if (query == null || query.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Search query must not be empty");
        }

        String cleanedQuery = query.trim();

        if (cleanedQuery.length() > 1000) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Search query must not exceed 1000 characters");
        }

        // Validate result limit

        if (limit < 1 || limit > 100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Limit must be between 1 and 100");
        }

        // Validate optional severity filter

        String normalizedLevel = null;

        if (level != null && !level.isBlank()) {

            normalizedLevel = level.trim()
                    .toUpperCase(Locale.ROOT);

            if (!List.of(
                    "INFO",
                    "WARN",
                    "ERROR",
                    "DEBUG"
            ).contains(normalizedLevel)) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid log level. Allowed values: INFO, WARN, ERROR, DEBUG");
            }
        }

        // Validate optional minimum similarity

        if (minSimilarity != null
                && (!Double.isFinite(minSimilarity)
                || minSimilarity < 0.0
                || minSimilarity > 1.0)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Minimum similarity must be between 0 and 1");
        }

        // Generate query embedding using Python AI service

        EmbeddingResponse embeddingResponse =
                aiIntegrationService.generateEmbedding(
                        cleanedQuery
                );

        // Execute filtered vector search

        return logEmbeddingRepository.searchSimilarLogs(
                embeddingResponse.getEmbedding(),
                embeddingResponse.getModelName(),
                limit,
                serviceId,
                normalizedLevel,
                minSimilarity
        );
    }
}
