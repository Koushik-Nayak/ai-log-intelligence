
package com.logintelligence.backend.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class IngestionApiKeyService {

    private final byte[] expectedApiKey;
    private final UUID allowedServiceId;

    public IngestionApiKeyService(
            @Value("${app.ingestion.api-key}") String apiKey,
            @Value("${app.ingestion.service-id}") UUID allowedServiceId) {

        if (apiKey == null || !apiKey.matches("[a-fA-F0-9]{64}")) {
            throw new IllegalStateException(
                    "Invalid ingestion API key configuration"
            );
        }

        this.expectedApiKey =
                apiKey.getBytes(StandardCharsets.UTF_8);

        this.allowedServiceId = allowedServiceId;
    }

    public boolean isValidApiKey(String providedApiKey) {

        if (providedApiKey == null || providedApiKey.length() != 64) {
            return false;
        }

        return MessageDigest.isEqual(
                expectedApiKey,
                providedApiKey.getBytes(StandardCharsets.UTF_8)
        );
    }

    public boolean isAllowedService(UUID serviceId) {

        return allowedServiceId.equals(serviceId);
    }
}
