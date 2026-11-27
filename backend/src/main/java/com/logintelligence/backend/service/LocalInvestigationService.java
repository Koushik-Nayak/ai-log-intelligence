
package com.logintelligence.backend.service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Service;

import com.logintelligence.backend.dto.IncidentEvidence;
import com.logintelligence.backend.dto.InvestigationContext;
import com.logintelligence.backend.dto.InvestigationResult;

@Service
public class LocalInvestigationService {

    public InvestigationResult investigate(
            InvestigationContext context) {

        List<IncidentEvidence> evidence = new ArrayList<>();

        evidence.addAll(context.incidentEvidence());
        evidence.addAll(context.historicalEvidence());

        StringBuilder content = new StringBuilder();

        content.append(context.title()).append(" ");

        for (IncidentEvidence log : context.incidentEvidence()) {
            content.append(log.message()).append(" ");
        }

        String text = content.toString()
                .toLowerCase(Locale.ROOT);

        String possibleCause;
        List<String> recommendations = new ArrayList<>();

        if (containsAny(text,
                "database", "jdbc", "connection pool",
                "sqlexception")) {

            possibleCause =
                    "The incident may be caused by database "
                    + "connectivity degradation, slow queries "
                    + "or connection pool exhaustion.";

            recommendations.add(
                    "Verify database availability and connectivity.");

            recommendations.add(
                    "Inspect database connection pool utilization.");

            recommendations.add(
                    "Review slow queries and database response times.");

            recommendations.add(
                    "Check connection timeout settings.");

        } else if (containsAny(text,
                "outofmemory", "out of memory",
                "heap space", "memory resource")) {

            possibleCause =
                    "The application may be experiencing "
                    + "memory exhaustion or excessive memory usage.";

            recommendations.add(
                    "Inspect JVM heap and memory utilization.");

            recommendations.add(
                    "Review garbage collection activity.");

            recommendations.add(
                    "Investigate potential memory leaks.");

        } else if (containsAny(text,
                "authentication", "unauthorized",
                "access denied", "login failed")) {

            possibleCause =
                    "The incident may be related to authentication "
                    + "or authorization failures.";

            recommendations.add(
                    "Review authentication failure logs.");

            recommendations.add(
                    "Verify token validity and expiration.");

            recommendations.add(
                    "Inspect access control configuration.");

        } else if (containsAny(text,
                "network", "gateway", "connection refused",
                "unavailable", "timeout", "timed out")) {

            possibleCause =
                    "A network connectivity problem or "
                    + "unavailable dependent service may "
                    + "be contributing to the incident.";

            recommendations.add(
                    "Verify dependent service availability.");

            recommendations.add(
                    "Inspect network connectivity and latency.");

            recommendations.add(
                    "Review request timeout and retry configuration.");

        } else if (containsAny(text,
                "transaction", "payment")) {

            possibleCause =
                    "The incident may be related to a failure "
                    + "in transaction or payment processing.";

            recommendations.add(
                    "Inspect transaction processing logs.");

            recommendations.add(
                    "Review transaction validation and rollback behaviour.");

            recommendations.add(
                    "Check dependent payment services.");

        } else {

            possibleCause =
                    "The available evidence indicates an "
                    + "application issue, but is insufficient "
                    + "to identify a specific root cause.";

            recommendations.add(
                    "Review detailed application error logs.");

            recommendations.add(
                    "Inspect recent configuration or deployment changes.");

            recommendations.add(
                    "Collect additional diagnostic information.");
        }

        if (!context.historicalEvidence().isEmpty()) {

            recommendations.add(
                    "Compare the retrieved historical logs "
                    + "with the current incident.");
        }

        recommendations.add(
                "Validate the suspected cause before applying fixes.");

        return new InvestigationResult(
                possibleCause,
                recommendations,
                evidence,
                "Local Rule-Based Engine v1.0"
        );
    }

    private boolean containsAny(
            String text, String... keywords) {

        for (String keyword : keywords) {

            if (text.contains(keyword)) {
                return true;
            }
        }

        return false;
    }
}
