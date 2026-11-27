package com.jsp.backend.monitoring;

import java.io.IOException;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import org.springframework.web.servlet.HandlerMapping;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class BankingRequestMonitoringFilter
        extends OncePerRequestFilter {

    private final LogForwardingService logForwardingService;

    public BankingRequestMonitoringFilter(
            LogForwardingService logForwardingService) {

        this.logForwardingService = logForwardingService;
    }
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {

        String path = request.getRequestURI()
                .substring(request.getContextPath().length());

        return !(path.equals("/api") || path.startsWith("/api/"));
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        long startTime = System.nanoTime();

        String traceId = UUID.randomUUID().toString();

        boolean failed = false;

        try {

            filterChain.doFilter(request, response);

        } catch (ServletException | IOException | RuntimeException ex) {

            failed = true;
            throw ex;

        } finally {

            long duration =
                    (System.nanoTime() - startTime) / 1_000_000;

            int status = failed ? 500 : response.getStatus();

            String level;
            String message;

            if (status >= 500) {

                level = "ERROR";
                message = "Banking API request failed";

            } else if (status >= 400) {

                level = "WARN";
                message = "Banking API request rejected";

            } else if (duration > 2000) {

                level = "WARN";
                message = "Banking API response time exceeded threshold";

            } else {

                level = "INFO";
                message = "Banking API request processed successfully";
            }

            Map<String, Object> metadata = new HashMap<>();
            
            Object routePattern = request.getAttribute(
                    HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE);

            String endpoint = routePattern != null
                    ? routePattern.toString()
                    : "UNMATCHED";

            metadata.put("endpoint", endpoint);

            metadata.put("method", request.getMethod());
            metadata.put("statusCode", status);
            metadata.put("responseTimeMs", duration);
            metadata.put("component", "BankingAPI");
            metadata.put("source", "demo-banking-backend");

            try {

                logForwardingService.forwardLog(
                        level,
                        message,
                        Instant.now(),
                        traceId,
                        metadata);

            } catch (RuntimeException ex) {

                // Monitoring must not interrupt banking operations.
            }
        }
    }
}