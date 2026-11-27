package com.logintelligence.backend.repository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.logintelligence.backend.dto.LogStatistics;
import com.logintelligence.backend.entity.LogEntry;
import com.logintelligence.backend.enums.LogLevel;

@Repository
public interface LogEntryRepository
        extends JpaRepository<LogEntry, UUID> {

    Page<LogEntry> findByService_Id(
            UUID serviceId, Pageable pageable);

    Page<LogEntry> findByLevel(
            LogLevel level, Pageable pageable);

    Page<LogEntry> findByService_IdAndLevel(
            UUID serviceId,
            LogLevel level,
            Pageable pageable);

    Page<LogEntry> findByMessageContainingIgnoreCase(
            String keyword, Pageable pageable);

    Page<LogEntry> findByTimestampBetween(
            Instant startTime,
            Instant endTime,
            Pageable pageable);

    long countByLevel(LogLevel level);

    @Query("""
        SELECT new com.logintelligence.backend.dto.LogStatistics(
            COUNT(l),
            COALESCE(SUM(CASE WHEN l.level = :errorLevel
                THEN 1L ELSE 0L END), 0L),
            COALESCE(SUM(CASE WHEN l.level = :warningLevel
                THEN 1L ELSE 0L END), 0L)
        )
        FROM LogEntry l
        WHERE l.service.id = :serviceId
        AND l.timestamp >= :startTime
        AND l.timestamp < :endTime
        """)
    LogStatistics getLogStatistics(
            @Param("serviceId") UUID serviceId,
            @Param("startTime") Instant startTime,
            @Param("endTime") Instant endTime,
            @Param("errorLevel") LogLevel errorLevel,
            @Param("warningLevel") LogLevel warningLevel);

    // Retrieve relevant logs for incident correlation

    @Query("""
        SELECT l
        FROM LogEntry l
        WHERE l.service.id = :serviceId
        AND l.timestamp >= :startTime
        AND l.timestamp < :endTime
        AND l.level IN :levels
        ORDER BY l.timestamp ASC, l.id ASC
        """)
    List<LogEntry> findIncidentCandidateLogs(
            @Param("serviceId") UUID serviceId,
            @Param("startTime") Instant startTime,
            @Param("endTime") Instant endTime,
            @Param("levels") List<LogLevel> levels);
    
    boolean existsByEventId(UUID eventId);
}