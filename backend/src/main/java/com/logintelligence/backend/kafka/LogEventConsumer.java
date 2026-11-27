package com.logintelligence.backend.kafka;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Component;

import com.logintelligence.backend.dto.LogEvent;
import com.logintelligence.backend.service.LogEventPersistenceService;

import tools.jackson.databind.ObjectMapper;

@Component
public class LogEventConsumer {

    private static final Logger logger =
            LoggerFactory.getLogger(LogEventConsumer.class);

    private final ObjectMapper objectMapper;
    private final LogEventPersistenceService persistenceService;

    public LogEventConsumer(
            ObjectMapper objectMapper,
            LogEventPersistenceService persistenceService) {

        this.objectMapper = objectMapper;
        this.persistenceService = persistenceService;
    }

    @KafkaListener(topics = "${app.kafka.topic.logs-raw}")
    public void consumeLog(String payload) {

        LogEvent event;

        try {
            event = objectMapper.readValue(
                    payload, LogEvent.class);

        } catch (Exception e) {

            logger.error("Failed to deserialize Kafka log event");

            throw new IllegalArgumentException(
                    "Invalid Kafka log event payload", e);
        }

        persistenceService.persistLogEvent(event);

        logger.info(
                "Log event processed successfully. Event ID: {}",
                event.getEventId());
    }
}