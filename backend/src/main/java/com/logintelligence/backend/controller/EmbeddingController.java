
package com.logintelligence.backend.controller;

import java.util.Map;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.logintelligence.backend.dto.EmbeddingRequest;
import com.logintelligence.backend.dto.EmbeddingResponse;
import com.logintelligence.backend.service.AiIntegrationService;
import com.logintelligence.backend.service.LogEmbeddingService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/embeddings")
public class EmbeddingController {

    private final AiIntegrationService aiIntegrationService;
    private final LogEmbeddingService logEmbeddingService;

    public EmbeddingController(
            AiIntegrationService aiIntegrationService,
            LogEmbeddingService logEmbeddingService) {

        this.aiIntegrationService = aiIntegrationService;
        this.logEmbeddingService = logEmbeddingService;
    }

    @PostMapping("/generate")
    public ResponseEntity<EmbeddingResponse> generateEmbedding(
            @Valid @RequestBody EmbeddingRequest request) {

        return ResponseEntity.ok(
                aiIntegrationService.generateEmbedding(
                        request.getText()
                )
        );
    }

    @PostMapping("/logs/{logId}")
    public ResponseEntity<Map<String, Object>> storeLogEmbedding(
            @PathVariable("logId") UUID logId) {

        boolean created =
                logEmbeddingService.generateAndStoreEmbedding(logId);

        return ResponseEntity.status(created ? 201 : 200)
                .body(Map.of(
                        "logId", logId,
                        "created", created,
                        "message", created
                                ? "Embedding generated and stored successfully"
                                : "Embedding already exists"
                ));
    }
}
