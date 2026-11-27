package com.logintelligence.backend.service;

import org.springframework.beans.factory.annotation.Qualifier;
import com.logintelligence.backend.dto.EmbeddingRequest;
import com.logintelligence.backend.dto.EmbeddingResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import com.logintelligence.backend.dto.AnomalyDetectionRequest;
import com.logintelligence.backend.dto.AnomalyDetectionResponse;
import com.logintelligence.backend.dto.LlmInvestigationRequest;
import com.logintelligence.backend.dto.LlmInvestigationResponse;

@Service
public class AiIntegrationService {

	private final RestClient aiRestClient;

	public AiIntegrationService(@Qualifier("aiRestClient") RestClient aiRestClient) {

		this.aiRestClient = aiRestClient;
	}

	public AnomalyDetectionResponse detectAnomaly(AnomalyDetectionRequest request) {

		try {

			AnomalyDetectionResponse response = aiRestClient.post().uri("/internal/ai/anomaly-detection")
					.contentType(MediaType.APPLICATION_JSON).body(request).retrieve()
					.body(AnomalyDetectionResponse.class);

			if (response == null) {
				throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "AI service returned an empty response");
			}

			return response;

		} catch (ResourceAccessException ex) {

			throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
					"Python AI service is unavailable or timed out", ex);

		} catch (RestClientException ex) {

			throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Failed to communicate with Python AI service",
					ex);
		}
	}

	public EmbeddingResponse generateEmbedding(String text) {

		if (text == null || text.isBlank() || text.length() > 10000) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid embedding text");
		}

		try {

			EmbeddingResponse response = aiRestClient.post().uri("/internal/ai/embeddings")
					.contentType(MediaType.APPLICATION_JSON).body(new EmbeddingRequest(text)).retrieve()
					.body(EmbeddingResponse.class);

			if (response == null || response.getDimensions() != 384 || response.getEmbedding() == null
					|| response.getEmbedding().size() != 384
					|| !"sentence-transformers/all-MiniLM-L6-v2".equals(response.getModelName())
					|| response.getEmbedding().stream().anyMatch(value -> value == null || !Double.isFinite(value))) {

				throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Invalid embedding response from AI service");
			}

			return response;

		} catch (ResourceAccessException exception) {

			throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "AI embedding service is unavailable",
					exception);

		} catch (RestClientException exception) {

			throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Failed to generate embedding", exception);
		}
	}

	public LlmInvestigationResponse investigateIncident(LlmInvestigationRequest request) {

		try {

			LlmInvestigationResponse response = aiRestClient.post().uri("/internal/ai/investigate")
					.contentType(MediaType.APPLICATION_JSON).body(request).retrieve()
					.body(LlmInvestigationResponse.class);

			if (response == null || response.possibleCause() == null || response.possibleCause().isBlank()
					|| response.recommendations() == null || response.recommendations().isEmpty()
					|| response.evidenceIds() == null || response.evidenceIds().isEmpty()
					|| !"openai/gpt-oss-20b".equals(response.modelName())) {

				throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Invalid LLM investigation response");
			}

			return response;

		} catch (ResourceAccessException exception) {

			throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "LLM investigation service unavailable");

		} catch (RestClientException exception) {

			throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "LLM investigation request failed");
		}
	}

}