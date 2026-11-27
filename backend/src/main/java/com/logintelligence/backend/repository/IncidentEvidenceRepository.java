
package com.logintelligence.backend.repository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.logintelligence.backend.dto.IncidentEvidence;

@Repository
public class IncidentEvidenceRepository {

    private final JdbcTemplate jdbcTemplate;

    public IncidentEvidenceRepository(
            JdbcTemplate jdbcTemplate) {

        this.jdbcTemplate = jdbcTemplate;
    }

    public List<IncidentEvidence> findIncidentEvidence(
            UUID incidentId, int limit) {

        if (incidentId == null) {
            throw new IllegalArgumentException(
                    "Incident ID must not be null");
        }

        if (limit < 1 || limit > 100) {
            throw new IllegalArgumentException(
                    "Limit must be between 1 and 100");
        }

        String sql = """
                SELECT
                    l.id AS log_id,
                    l.level,
                    l.message,
                    l.timestamp
                FROM incident_logs il
                JOIN logs l ON il.log_id = l.id
                WHERE il.incident_id = ?
                ORDER BY
                    CASE l.level
                        WHEN 'ERROR' THEN 1
                        WHEN 'WARN' THEN 2
                        WHEN 'INFO' THEN 3
                        ELSE 4
                    END,
                    l.timestamp ASC,
                    l.id ASC
                LIMIT ?
                """;

        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> new IncidentEvidence(
                        rs.getObject("log_id", UUID.class),
                        rs.getString("level"),
                        rs.getString("message"),
                        rs.getObject(
                                "timestamp",
                                OffsetDateTime.class
                        ).toInstant(),
                        "INCIDENT_LOG",
                        null
                ),
                incidentId,
                limit
        );
    }
}
