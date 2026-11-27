
package com.logintelligence.backend.repository;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.logintelligence.backend.entity.AiAnalysis;

@Repository
public interface AiAnalysisRepository
        extends JpaRepository<AiAnalysis, UUID> {

    Page<AiAnalysis> findByIncident_Id(
            UUID incidentId,
            Pageable pageable);

    long countByIncident_Id(UUID incidentId);
}
