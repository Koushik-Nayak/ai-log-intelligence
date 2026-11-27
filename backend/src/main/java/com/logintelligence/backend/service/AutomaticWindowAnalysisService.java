package com.logintelligence.backend.service;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.logintelligence.backend.dto.AnomalyResultResponse;
import com.logintelligence.backend.dto.LogStatistics;
import com.logintelligence.backend.entity.AnomalyResult;
import com.logintelligence.backend.repository.AnomalyResultRepository;

@Service
public class AutomaticWindowAnalysisService {

    private static final int MINIMUM_LOGS = 20;

    private final LogAggregationService logAggregationService;
    private final AnomalyAnalysisService anomalyAnalysisService;
    private final AnomalyResultRepository anomalyResultRepository;
    private final IncidentCorrelationService incidentCorrelationService;

    public AutomaticWindowAnalysisService(
            LogAggregationService logAggregationService,
            AnomalyAnalysisService anomalyAnalysisService,
            AnomalyResultRepository anomalyResultRepository,
            IncidentCorrelationService incidentCorrelationService) {

        this.logAggregationService = logAggregationService;
        this.anomalyAnalysisService = anomalyAnalysisService;
        this.anomalyResultRepository = anomalyResultRepository;
        this.incidentCorrelationService = incidentCorrelationService;
    }

    public void processWindow(UUID serviceId, Instant windowStart) {

        LogStatistics statistics =
                logAggregationService.aggregateLogs(
                        serviceId, windowStart);

        if (statistics.getTotalLogs() < MINIMUM_LOGS) {
            return;
        }

        Optional<AnomalyResult> previousResult =
                anomalyResultRepository
                .findFirstByService_IdAndWindowStartOrderByCreatedAtDesc(
                        serviceId, windowStart);

        if (previousResult.isPresent()) {

            AnomalyResult previous = previousResult.get();

            boolean unchanged =
                    previous.getTotalLogs() == statistics.getTotalLogs()
                    && previous.getErrorCount() == statistics.getErrorCount()
                    && previous.getWarningCount() == statistics.getWarningCount();

            if (unchanged) {

                if (previous.isAnomaly()) {
                    incidentCorrelationService.correlateAnomaly(
                            previous.getId());
                }

                return;
            }
        }

        AnomalyResultResponse result =
                anomalyAnalysisService.analyzeWindow(
                        serviceId, windowStart);

        if (result.isAnomaly()) {
            incidentCorrelationService.correlateAnomaly(
                    result.getId());
        }
    }
}