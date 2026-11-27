package com.logintelligence.backend.repository;

import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.logintelligence.backend.entity.AnomalyResult;

@Repository
public interface AnomalyResultRepository
        extends JpaRepository<AnomalyResult, UUID> {

    Page<AnomalyResult> findByService_Id(
            UUID serviceId,
            Pageable pageable);

    Page<AnomalyResult> findByAnomaly(
            boolean anomaly,
            Pageable pageable);

    Page<AnomalyResult> findByService_IdAndAnomaly(
            UUID serviceId,
            boolean anomaly,
            Pageable pageable);

    Optional<AnomalyResult>
        findByService_IdAndWindowStartAndWindowEndAndModelNameAndModelVersion(
            UUID serviceId,
            Instant windowStart,
            Instant windowEnd,
            String modelName,
            String modelVersion);

    long countByAnomaly(boolean anomaly);
    boolean existsByService_IdAndWindowStart(
            UUID serviceId,
            Instant windowStart
    );
    
    Optional<AnomalyResult> findFirstByService_IdAndWindowStartOrderByCreatedAtDesc(
            UUID serviceId,
            Instant windowStart
    );
}