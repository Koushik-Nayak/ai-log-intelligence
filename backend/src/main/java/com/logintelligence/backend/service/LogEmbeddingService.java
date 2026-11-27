
package com.logintelligence.backend.service;

import java.util.UUID;

import org.springframework.stereotype.Service;

import com.logintelligence.backend.dto.EmbeddingResponse;
import com.logintelligence.backend.entity.LogEntry;
import com.logintelligence.backend.exception.ResourceNotFoundException;
import com.logintelligence.backend.repository.LogEmbeddingRepository;
import com.logintelligence.backend.repository.LogEntryRepository;

@Service
public class LogEmbeddingService {

    private static final String MODEL_NAME =
            "sentence-transformers/all-MiniLM-L6-v2";

    private final LogEntryRepository logEntryRepository;
    private final LogEmbeddingRepository logEmbeddingRepository;
    private final AiIntegrationService aiIntegrationService;

    public LogEmbeddingService(
            LogEntryRepository logEntryRepository,
            LogEmbeddingRepository logEmbeddingRepository,
            AiIntegrationService aiIntegrationService) {

        this.logEntryRepository = logEntryRepository;
        this.logEmbeddingRepository = logEmbeddingRepository;
        this.aiIntegrationService = aiIntegrationService;
    }

    public boolean generateAndStoreEmbedding(UUID logId) {

        LogEntry log = logEntryRepository.findById(logId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Log not found: " + logId
                ));

        if (logEmbeddingRepository.existsByLogIdAndModelName(
                logId, MODEL_NAME)) {

            return false;
        }

        EmbeddingResponse response =
                aiIntegrationService.generateEmbedding(
                        log.getMessage()
                );

        return logEmbeddingRepository.saveEmbedding(
                logId,
                response.getModelName(),
                response.getEmbedding()
        );
    }
}
