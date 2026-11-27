package com.logintelligence.backend.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.logintelligence.backend.entity.IncidentLog;

@Repository
public interface IncidentLogRepository
        extends JpaRepository<IncidentLog, UUID> {

    Page<IncidentLog> findByIncident_Id(
            UUID incidentId, Pageable pageable);

    List<IncidentLog> findByIncident_Id(UUID incidentId);

    boolean existsByIncident_IdAndLog_Id(
            UUID incidentId, UUID logId);

    long countByIncident_Id(UUID incidentId);

    List<IncidentLog> findByLog_Id(UUID logId);
}