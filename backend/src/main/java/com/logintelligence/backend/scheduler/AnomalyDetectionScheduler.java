package com.logintelligence.backend.scheduler;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.logintelligence.backend.repository.MonitoredServiceRepository;
import com.logintelligence.backend.service.AutomaticWindowAnalysisService;

@Component
public class AnomalyDetectionScheduler {

    private static final Logger logger =
            LoggerFactory.getLogger(AnomalyDetectionScheduler.class);

    private final MonitoredServiceRepository serviceRepository;

    private final AutomaticWindowAnalysisService windowAnalysisService;

    @Value("${app.anomaly.scheduler.enabled}")
    private boolean enabled;

    @Value("${app.anomaly.scheduler.grace-period-seconds}")
    private long gracePeriodSeconds;

    @Value("${app.anomaly.scheduler.lookback-minutes}")
    private int lookbackMinutes;

    public AnomalyDetectionScheduler(
            MonitoredServiceRepository serviceRepository,
            AutomaticWindowAnalysisService windowAnalysisService) {

        this.serviceRepository = serviceRepository;
        this.windowAnalysisService = windowAnalysisService;
    }

    @Scheduled(
        fixedDelayString = "${app.anomaly.scheduler.fixed-delay-ms}",
        initialDelayString = "${app.anomaly.scheduler.initial-delay-ms}"
    )
    public void runAutomaticAnalysis() {

        if (!enabled) {
            return;
        }

        Instant latestWindowEnd = Instant.now()
                .minusSeconds(gracePeriodSeconds)
                .truncatedTo(ChronoUnit.MINUTES);

        Instant firstWindowStart = latestWindowEnd
                .minus(lookbackMinutes, ChronoUnit.MINUTES);

        List<UUID> serviceIds =
                serviceRepository.findAllServiceIds();

        logger.debug(
                "Automatic anomaly analysis started for {} services",
                serviceIds.size());

        for (UUID serviceId : serviceIds) {

            for (Instant windowStart = firstWindowStart;
                    windowStart.isBefore(latestWindowEnd);
                    windowStart = windowStart.plus(1, ChronoUnit.MINUTES)) {

                try {

                    windowAnalysisService.processWindow(
                            serviceId, windowStart);

                } catch (Exception exception) {

                    logger.error(
                            "Automatic analysis failed for service {} "
                            + "and window {}",
                            serviceId,
                            windowStart,
                            exception);
                }
            }
        }

        logger.debug("Automatic anomaly analysis completed");
    }
}