
package com.logintelligence.backend.repository;

import java.util.List;
import java.util.UUID;

import java.time.OffsetDateTime;
import com.logintelligence.backend.dto.SemanticSearchResult;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;
import java.time.Instant;
import com.logintelligence.backend.dto.IncidentEvidence;
import java.util.ArrayList;
import java.util.Locale;

@Repository
public class LogEmbeddingRepository {

    private final JdbcTemplate jdbcTemplate;

    public LogEmbeddingRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public boolean saveEmbedding(
            UUID logId,
            String modelName,
            List<Double> embedding) {

        if (embedding == null
                || embedding.size() != 384
                || embedding.stream().anyMatch(
                    value -> value == null
                            || !Double.isFinite(value))) {

            throw new IllegalArgumentException(
                    "Invalid embedding vector"
            );
        }

        String sql = """
                INSERT INTO log_embeddings
                    (log_id, model_name, embedding)
                VALUES (?, ?, CAST(? AS vector))
                ON CONFLICT (log_id, model_name)
                DO NOTHING
                """;

        int inserted = jdbcTemplate.update(
                sql,
                logId,
                modelName,
                embedding.toString()
        );

        return inserted > 0;
    }

    public boolean existsByLogIdAndModelName(
            UUID logId,
            String modelName) {

        String sql = """
                SELECT EXISTS (
                    SELECT 1
                    FROM log_embeddings
                    WHERE log_id = ?
                    AND model_name = ?
                )
                """;

        Boolean exists = jdbcTemplate.queryForObject(
                sql,
                Boolean.class,
                logId,
                modelName
        );

        return Boolean.TRUE.equals(exists);
    }
    

public List<UUID> findPendingLogIds(
        String modelName, int batchSize) {

    if (batchSize < 1 || batchSize > 100) {
        throw new IllegalArgumentException(
                "Batch size must be between 1 and 100"
        );
    }

    String sql = """
            SELECT l.id
            FROM logs l
            WHERE NOT EXISTS (
                SELECT 1
                FROM log_embeddings e
                WHERE e.log_id = l.id
                AND e.model_name = ?
            )
            ORDER BY l.received_at ASC, l.id ASC
            LIMIT ?
            """;

    return jdbcTemplate.query(
            sql,
            (rs, rowNum) -> rs.getObject("id", UUID.class),
            modelName,
            batchSize
    );
}



public List<SemanticSearchResult> searchSimilarLogs(
        List<Double> queryEmbedding,
        String modelName,
        int limit) {

    return searchSimilarLogs(
            queryEmbedding,
            modelName,
            limit,
            null,
            null,
            null
    );
}


public List<SemanticSearchResult> searchSimilarLogs(
        List<Double> queryEmbedding,
        String modelName,
        int limit,
        UUID serviceId,
        String level,
        Double minSimilarity) {

    if (queryEmbedding == null
            || queryEmbedding.size() != 384
            || queryEmbedding.stream().anyMatch(
                    value -> value == null
                            || !Double.isFinite(value))) {

        throw new IllegalArgumentException(
                "Invalid query embedding");
    }

    if (limit < 1 || limit > 100) {

        throw new IllegalArgumentException(
                "Limit must be between 1 and 100");
    }

    if (minSimilarity != null
            && (!Double.isFinite(minSimilarity)
            || minSimilarity < 0.0
            || minSimilarity > 1.0)) {

        throw new IllegalArgumentException(
                "Minimum similarity must be between 0 and 1");
    }

    String normalizedLevel = null;

    if (level != null && !level.isBlank()) {

        normalizedLevel = level.trim()
                .toUpperCase(Locale.ROOT);

        if (!List.of(
                "INFO",
                "WARN",
                "ERROR",
                "DEBUG"
        ).contains(normalizedLevel)) {

            throw new IllegalArgumentException(
                    "Invalid log level");
        }
    }

    StringBuilder sql = new StringBuilder("""
            SELECT *
            FROM (
                SELECT
                    l.id AS log_id,
                    l.service_id,
                    s.service_name,
                    l.level,
                    l.message,
                    l.timestamp,
                    1 - (e.embedding <=> CAST(? AS vector))
                        AS similarity
                FROM log_embeddings e
                JOIN logs l ON e.log_id = l.id
                JOIN services s ON l.service_id = s.id
                WHERE e.model_name = ?
            """);

    List<Object> parameters = new ArrayList<>();

    parameters.add(queryEmbedding.toString());
    parameters.add(modelName);

    // Optional service filter

    if (serviceId != null) {

        sql.append(" AND l.service_id = ? ");

        parameters.add(serviceId);
    }

    // Optional severity filter

    if (normalizedLevel != null) {

        sql.append(" AND l.level = ? ");

        parameters.add(normalizedLevel);
    }

    sql.append(" ) AS ranked_logs ");

    // Optional minimum similarity filter

    if (minSimilarity != null) {

        sql.append(" WHERE similarity >= ? ");

        parameters.add(minSimilarity);
    }

    // Rank eligible results and apply limit

    sql.append("""
            ORDER BY similarity DESC, log_id ASC
            LIMIT ?
            """);

    parameters.add(limit);

    return jdbcTemplate.query(
            sql.toString(),

            (rs, rowNum) -> new SemanticSearchResult(

                    rs.getObject(
                            "log_id",
                            UUID.class
                    ),

                    rs.getObject(
                            "service_id",
                            UUID.class
                    ),

                    rs.getString("service_name"),

                    rs.getString("level"),

                    rs.getString("message"),

                    rs.getObject(
                            "timestamp",
                            OffsetDateTime.class
                    ).toInstant(),

                    rs.getDouble("similarity")
            ),

            parameters.toArray()
    );
}



public List<IncidentEvidence> findHistoricalEvidence(
        List<Double> queryEmbedding,
        String modelName,
        UUID serviceId,
        UUID incidentId,
        Instant beforeTimestamp,
        int limit) {

    if (queryEmbedding == null
            || queryEmbedding.size() != 384
            || queryEmbedding.stream().anyMatch(
                    value -> value == null
                    || !Double.isFinite(value))) {

        throw new IllegalArgumentException(
                "Invalid query embedding");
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
                l.timestamp,
                1 - (e.embedding <=> CAST(? AS vector))
                    AS similarity
            FROM log_embeddings e
            JOIN logs l ON e.log_id = l.id
            WHERE e.model_name = ?
                AND l.service_id = ?
                AND l.timestamp < ?
                AND l.level IN ('ERROR', 'WARN')
                AND NOT EXISTS (
                    SELECT 1
                    FROM incident_logs il
                    WHERE il.incident_id = ?
                        AND il.log_id = l.id
                )
            ORDER BY similarity DESC,
                l.timestamp DESC,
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
                    "HISTORICAL_LOG",
                    rs.getDouble("similarity")
            ),
            queryEmbedding.toString(),
            modelName,
            serviceId,
            beforeTimestamp.atOffset(
                    java.time.ZoneOffset.UTC),
            incidentId,
            limit
    );
}



}
