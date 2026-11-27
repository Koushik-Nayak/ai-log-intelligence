package com.logintelligence.backend.kafka;

import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.logintelligence.backend.dto.LogEvent;

import tools.jackson.databind.ObjectMapper;

@Service
public class LogEventProducer {

    private static final Logger logger =
            LoggerFactory.getLogger(LogEventProducer.class);

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;
    private final String topic;

    public LogEventProducer(
            KafkaTemplate<String, String> kafkaTemplate,
            ObjectMapper objectMapper,
            @Value("${app.kafka.topic.logs-raw}") String topic) {

        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
        this.topic = topic;
    }

    public void publishLog(LogEvent event) {

        String payload;

        try {
            payload = objectMapper.writeValueAsString(event);
        } catch (Exception e) {

            logger.error("Failed to serialize log event: {}",
                    event.getEventId(), e);

            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    "Failed to serialize log event", e);
        }

        try {

            kafkaTemplate.send(
                    topic,
                    event.getServiceId().toString(),
                    payload
            ).get(10, TimeUnit.SECONDS);

            logger.info(
                    "Log event published successfully. Event ID: {}",
                    event.getEventId());

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Log publishing interrupted", e);

        } catch (TimeoutException e) {

            logger.error("Kafka acknowledgement timed out", e);

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Kafka acknowledgement timed out. Delivery status unknown",
                    e);

        } catch (ExecutionException | RuntimeException e) {

            logger.error("Failed to publish log event", e);

            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Unable to publish log event to Kafka", e);
        }
    }
}