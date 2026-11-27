package com.logintelligence.backend.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.logintelligence.backend.entity.MonitoredService;

@Repository
public interface MonitoredServiceRepository
        extends JpaRepository<MonitoredService, UUID> {

    @Query("SELECT s.id FROM MonitoredService s")
    List<UUID> findAllServiceIds();

    // Check duplicate during registration
    boolean existsByServiceNameIgnoreCaseAndEnvironmentIgnoreCase(
            String serviceName,
            String environment
    );

    // Check duplicate during update, excluding current service
    boolean existsByServiceNameIgnoreCaseAndEnvironmentIgnoreCaseAndIdNot(
            String serviceName,
            String environment,
            UUID id
    );
}