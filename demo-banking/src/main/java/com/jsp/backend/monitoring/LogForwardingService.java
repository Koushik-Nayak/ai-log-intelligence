
package com.jsp.backend.monitoring;

import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class LogForwardingService {

    private static final Logger logger =
            LoggerFactory.getLogger(LogForwardingService.class);

    private final RestClient restClient;

    @Value("${log.intelligence.enabled}")
    private boolean enabled;

    @Value("${log.intelligence.service-id}")
    private UUID serviceId;

    @Value("${log.intelligence.api-key}")
    private String apiKey;

    public LogForwardingService(
            @Qualifier("logIntelligenceRestClient")
            RestClient restClient) {

        this.restClient = restClient;
    }

    @Async("monitoringExecutor")
    public void forwardLog(
            String level,
            String message,
            Instant timestamp,
            String traceId,
            Map<String, Object> metadata) {

        if (!enabled) {
            return;
        }

        try {

            Map<String, Object> payload = new HashMap<>();

            payload.put("serviceId", serviceId);
            payload.put("level", level);
            payload.put("message", message);
            payload.put("timestamp", timestamp);
            payload.put("traceId", traceId);
            payload.put("metadata", metadata);

            restClient.post()
                    .uri("/api/v1/logs")
                    .header("X-API-Key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .toBodilessEntity();

        } catch (Exception exception) {

            logger.warn(
                    "Log forwarding failed: {}",
                    exception.getClass().getSimpleName());
        }
    }
}
