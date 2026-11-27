package com.logintelligence.backend.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.logintelligence.backend.dto.AnomalyDetectionRequest;
import com.logintelligence.backend.dto.AnomalyDetectionResponse;
import com.logintelligence.backend.dto.AnomalyResultResponse;
import com.logintelligence.backend.dto.LogStatistics;
import com.logintelligence.backend.entity.AnomalyResult;
import com.logintelligence.backend.entity.MonitoredService;
import com.logintelligence.backend.exception.ResourceNotFoundException;
import com.logintelligence.backend.repository.AnomalyResultRepository;
import com.logintelligence.backend.repository.MonitoredServiceRepository;

@Service
public class AnomalyAnalysisService {

    private static final int MINIMUM_LOG_COUNT = 20;

    private final AnomalyResultRepository anomalyRepository;
    private final MonitoredServiceRepository serviceRepository;
    private final LogAggregationService logAggregationService;
    private final AiIntegrationService aiIntegrationService;

    public AnomalyAnalysisService(
            AnomalyResultRepository anomalyRepository,
            MonitoredServiceRepository serviceRepository,
            LogAggregationService logAggregationService,
            AiIntegrationService aiIntegrationService) {

        this.anomalyRepository = anomalyRepository;
        this.serviceRepository = serviceRepository;
        this.logAggregationService = logAggregationService;
        this.aiIntegrationService = aiIntegrationService;
    }

    @Transactional
    public AnomalyResultResponse analyzeWindow(
            UUID serviceId,
            Instant windowStart) {

        if (serviceId == null || windowStart == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Service ID and window start are required");
        }

        if (!windowStart.equals(
                windowStart.truncatedTo(ChronoUnit.MINUTES))) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Window start must be aligned to a minute");
        }

        Instant windowEnd = windowStart.plusSeconds(60);

        if (windowEnd.isAfter(Instant.now())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Only completed time windows can be analyzed");
        }

        MonitoredService monitoredService =
                serviceRepository.findById(serviceId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Service not found with ID: " + serviceId));

        LogStatistics statistics =
                logAggregationService.aggregateLogs(
                        serviceId,
                        windowStart);

        long totalLogs = statistics.getTotalLogs();
        long errorCount = statistics.getErrorCount();
        long warningCount = statistics.getWarningCount();

        if (totalLogs < MINIMUM_LOG_COUNT) {
            throw new ResponseStatusException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "Insufficient logs for ML analysis. "
                    + "Minimum required: " + MINIMUM_LOG_COUNT
                    + ", available: " + totalLogs);
        }

        if (totalLogs > Integer.MAX_VALUE) {
            throw new ResponseStatusException(
                    HttpStatus.UNPROCESSABLE_ENTITY,
                    "Log count exceeds the supported ML input range");
        }

        AnomalyDetectionRequest request =
                new AnomalyDetectionRequest(
                        Math.toIntExact(totalLogs),
                        Math.toIntExact(errorCount),
                        Math.toIntExact(warningCount));

        AnomalyDetectionResponse prediction =
                aiIntegrationService.detectAnomaly(request);

        Optional<AnomalyResult> existingResult =
                anomalyRepository
                .findByService_IdAndWindowStartAndWindowEndAndModelNameAndModelVersion(
                        serviceId,
                        windowStart,
                        windowEnd,
                        prediction.getModelName(),
                        prediction.getModelVersion());

        AnomalyResult result = existingResult
                .orElseGet(AnomalyResult::new);

        result.setService(monitoredService);
        result.setWindowStart(windowStart);
        result.setWindowEnd(windowEnd);

        result.setTotalLogs(totalLogs);
        result.setErrorCount(errorCount);
        result.setWarningCount(warningCount);

        result.setErrorRate(
                (double) errorCount / totalLogs);

        result.setWarningRate(
                (double) warningCount / totalLogs);

        result.setAnomaly(prediction.isAnomaly());
        result.setAnomalyScore(prediction.getAnomalyScore());
        result.setModelName(prediction.getModelName());
        result.setModelVersion(prediction.getModelVersion());

        AnomalyResult savedResult =
                anomalyRepository.save(result);

        return mapToResponse(savedResult);
    }

    @Transactional(readOnly = true)
    public Page<AnomalyResultResponse> getAllResults(
            UUID serviceId,
            Boolean anomaly,
            int page,
            int size) {

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(
                        Sort.Order.desc("windowStart"),
                        Sort.Order.desc("id")));

        Page<AnomalyResult> results;

        if (serviceId != null && anomaly != null) {

            results =
                    anomalyRepository.findByService_IdAndAnomaly(
                            serviceId,
                            anomaly,
                            pageable);

        } else if (serviceId != null) {

            results = anomalyRepository.findByService_Id(
                    serviceId,
                    pageable);

        } else if (anomaly != null) {

            results = anomalyRepository.findByAnomaly(
                    anomaly,
                    pageable);

        } else {

            results = anomalyRepository.findAll(pageable);
        }

        return results.map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public AnomalyResultResponse getResultById(UUID id) {

        AnomalyResult result = anomalyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Anomaly result not found with ID: " + id));

        return mapToResponse(result);
    }

    private AnomalyResultResponse mapToResponse(
            AnomalyResult result) {

        return new AnomalyResultResponse(
                result.getId(),
                result.getService().getId(),
                result.getService().getServiceName(),
                result.getWindowStart(),
                result.getWindowEnd(),
                result.getTotalLogs(),
                result.getErrorCount(),
                result.getWarningCount(),
                result.getErrorRate(),
                result.getWarningRate(),
                result.isAnomaly(),
                result.getAnomalyScore(),
                result.getModelName(),
                result.getModelVersion(),
                result.getCreatedAt());
    }
}