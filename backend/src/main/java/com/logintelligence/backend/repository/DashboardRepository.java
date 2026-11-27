
package com.logintelligence.backend.repository;

import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import com.logintelligence.backend.dto.dashboard.DashboardSummaryResponse;
import com.logintelligence.backend.dto.dashboard.LogTrendResponse;

@Repository
public class DashboardRepository {

    private final JdbcTemplate jdbcTemplate;

    public DashboardRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public DashboardSummaryResponse getSummary() {

        String sql = """
                SELECT
                    l.total_logs,
                    l.info_logs,
                    l.warning_logs,
                    l.error_logs,
                    l.debug_logs,
                    s.total_services,
                    i.total_incidents,
                    i.open_incidents,
                    i.investigating_incidents,
                    i.resolved_incidents,
                    a.detected_anomalies

                FROM (
                    SELECT
                        COUNT(*) AS total_logs,
                        COUNT(*) FILTER (
                            WHERE level = 'INFO'
                        ) AS info_logs,
                        COUNT(*) FILTER (
                            WHERE level = 'WARN'
                        ) AS warning_logs,
                        COUNT(*) FILTER (
                            WHERE level = 'ERROR'
                        ) AS error_logs,
                        COUNT(*) FILTER (
                            WHERE level = 'DEBUG'
                        ) AS debug_logs
                    FROM logs
                ) l

                CROSS JOIN (
                    SELECT
                        COUNT(*) AS total_services
                    FROM services
                ) s

                CROSS JOIN (
                    SELECT
                        COUNT(*) AS total_incidents,
                        COUNT(*) FILTER (
                            WHERE status = 'OPEN'
                        ) AS open_incidents,
                        COUNT(*) FILTER (
                            WHERE status = 'INVESTIGATING'
                        ) AS investigating_incidents,
                        COUNT(*) FILTER (
                            WHERE status = 'RESOLVED'
                        ) AS resolved_incidents
                    FROM incidents
                ) i

                CROSS JOIN (
                    SELECT
                        COUNT(*) AS detected_anomalies
                    FROM anomaly_results
                    WHERE is_anomaly = TRUE
                ) a
                """;

        return jdbcTemplate.queryForObject(
                sql,
                (rs, rowNum) -> new DashboardSummaryResponse(
                        rs.getLong("total_logs"),
                        rs.getLong("info_logs"),
                        rs.getLong("warning_logs"),
                        rs.getLong("error_logs"),
                        rs.getLong("debug_logs"),
                        rs.getLong("total_services"),
                        rs.getLong("total_incidents"),
                        rs.getLong("open_incidents"),
                        rs.getLong("investigating_incidents"),
                        rs.getLong("resolved_incidents"),
                        rs.getLong("detected_anomalies")
                )
        );
    }

    public List<LogTrendResponse> getLogTrends() {

        String sql = """
                WITH bounds AS (
                    SELECT date_trunc(
                        'hour', NOW(), 'UTC'
                    ) AS current_hour
                ),

                hours AS (
                    SELECT generate_series(
                        current_hour - INTERVAL '47 hours',
                        current_hour,
                        INTERVAL '1 hour'
                    ) AS hour_start
                    FROM bounds
                ),

                aggregated_logs AS (
                    SELECT
                        date_trunc(
                            'hour', timestamp, 'UTC'
                        ) AS hour_start,

                        COUNT(*) AS total_logs,

                        COUNT(*) FILTER (
                            WHERE level = 'INFO'
                        ) AS info_logs,

                        COUNT(*) FILTER (
                            WHERE level = 'WARN'
                        ) AS warning_logs,

                        COUNT(*) FILTER (
                            WHERE level = 'ERROR'
                        ) AS error_logs,

                        COUNT(*) FILTER (
                            WHERE level = 'DEBUG'
                        ) AS debug_logs

                    FROM logs

                    WHERE timestamp >= (
                        SELECT current_hour
                            - INTERVAL '47 hours'
                        FROM bounds
                    )

                    AND timestamp <= NOW()

                    GROUP BY 1
                )

                SELECT
                    h.hour_start,

                    COALESCE(
                        a.total_logs, 0
                    ) AS total_logs,

                    COALESCE(
                        a.info_logs, 0
                    ) AS info_logs,

                    COALESCE(
                        a.warning_logs, 0
                    ) AS warning_logs,

                    COALESCE(
                        a.error_logs, 0
                    ) AS error_logs,

                    COALESCE(
                        a.debug_logs, 0
                    ) AS debug_logs

                FROM hours h

                LEFT JOIN aggregated_logs a
                    ON h.hour_start = a.hour_start

                ORDER BY h.hour_start ASC
                """;

        return jdbcTemplate.query(
                sql,
                (rs, rowNum) -> new LogTrendResponse(
                        rs.getTimestamp("hour_start")
                                .toInstant(),

                        rs.getLong("total_logs"),

                        rs.getLong("info_logs"),

                        rs.getLong("warning_logs"),

                        rs.getLong("error_logs"),

                        rs.getLong("debug_logs")
                )
        );
    }
}
