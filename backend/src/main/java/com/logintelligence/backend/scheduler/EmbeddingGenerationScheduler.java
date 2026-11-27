
package com.logintelligence.backend.scheduler;

import java.util.List;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.logintelligence.backend.repository.LogEmbeddingRepository;
import com.logintelligence.backend.service.LogEmbeddingService;

@Component
public class EmbeddingGenerationScheduler {

    private static final Logger logger =
            LoggerFactory.getLogger(
                    EmbeddingGenerationScheduler.class);

    private static final String MODEL_NAME =
            "sentence-transformers/all-MiniLM-L6-v2";

    private final LogEmbeddingRepository logEmbeddingRepository;
    private final LogEmbeddingService logEmbeddingService;

    @Value("${app.embedding.scheduler.enabled}")
    private boolean enabled;

    @Value("${app.embedding.scheduler.batch-size}")
    private int batchSize;

    public EmbeddingGenerationScheduler(
            LogEmbeddingRepository logEmbeddingRepository,
            LogEmbeddingService logEmbeddingService) {

        this.logEmbeddingRepository = logEmbeddingRepository;
        this.logEmbeddingService = logEmbeddingService;
    }

    @Scheduled(
        scheduler = "embeddingTaskScheduler",
        fixedDelayString =
                "${app.embedding.scheduler.fixed-delay-ms}",
        initialDelayString =
                "${app.embedding.scheduler.initial-delay-ms}"
    )
    public void generatePendingEmbeddings() {

        if (!enabled) {
            return;
        }

        List<UUID> pendingLogIds =
                logEmbeddingRepository.findPendingLogIds(
                        MODEL_NAME, batchSize);

        if (pendingLogIds.isEmpty()) {
            return;
        }

        int generated = 0;
        int skipped = 0;
        int failed = 0;

        for (UUID logId : pendingLogIds) {

            try {

                boolean created =
                        logEmbeddingService
                                .generateAndStoreEmbedding(logId);

                if (created) {
                    generated++;
                } else {
                    skipped++;
                }

            } catch (Exception exception) {

                failed++;

                logger.warn(
                        "Embedding generation failed for log {}: {}",
                        logId,
                        exception.getClass().getSimpleName()
                );

                break;
            }
        }

        logger.info(
                "Embedding batch completed: generated={}, skipped={}, failed={}",
                generated, skipped, failed
        );
    }
}
