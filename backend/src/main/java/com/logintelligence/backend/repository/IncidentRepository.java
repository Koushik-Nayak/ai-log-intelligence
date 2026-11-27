package com.logintelligence.backend.repository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.logintelligence.backend.entity.Incident;
import com.logintelligence.backend.enums.IncidentSeverity;
import com.logintelligence.backend.enums.IncidentStatus;

@Repository
public interface IncidentRepository 
        extends JpaRepository<Incident, UUID> {

    Page<Incident> findByService_Id(
            UUID serviceId, Pageable pageable);

    Page<Incident> findByStatus(
            IncidentStatus status, Pageable pageable);

    Page<Incident> findBySeverity(
            IncidentSeverity severity, Pageable pageable);

    Page<Incident> findByService_IdAndStatus(
            UUID serviceId,
            IncidentStatus status,
            Pageable pageable);

    List<Incident> 
        findByService_IdAndStatusInAndLastSeenGreaterThanEqualOrderByLastSeenDesc(
            UUID serviceId,
            List<IncidentStatus> statuses,
            Instant cutoffTime);

    long countByStatus(IncidentStatus status);

    long countBySeverity(IncidentSeverity severity);
}