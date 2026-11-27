
package com.logintelligence.backend.security;

import java.io.IOException;
import java.util.List;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import com.logintelligence.backend.service.IngestionApiKeyService;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

public class IngestionApiKeyFilter extends OncePerRequestFilter {

    private final IngestionApiKeyService apiKeyService;

    public IngestionApiKeyFilter(
            IngestionApiKeyService apiKeyService) {

        this.apiKeyService = apiKeyService;
    }

    @Override
    protected boolean shouldNotFilter(
            HttpServletRequest request) {

        return !"POST".equalsIgnoreCase(request.getMethod())
                || !"/api/v1/logs".equals(request.getServletPath());
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String apiKey = request.getHeader("X-API-Key");

        if (apiKey == null) {
            filterChain.doFilter(request, response);
            return;
        }

        if (!apiKeyService.isValidApiKey(apiKey)) {

            response.setStatus(
                    HttpServletResponse.SC_UNAUTHORIZED
            );

            response.setContentType("application/json");

            response.getWriter().write(
                    "{\"error\":\"Invalid ingestion API key\"}"
            );

            return;
        }

        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(
                        "banking-log-ingestion",
                        null,
                        List.of(
                            new SimpleGrantedAuthority("ROLE_INGESTION")
                        )
                );

        SecurityContext context =
                SecurityContextHolder.createEmptyContext();

        context.setAuthentication(authentication);

        SecurityContextHolder.setContext(context);

        filterChain.doFilter(request, response);
    }
}
