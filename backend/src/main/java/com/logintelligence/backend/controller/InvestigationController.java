
package com.logintelligence.backend.controller;

import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.logintelligence.backend.dto.AiAnalysisResponse;
import com.logintelligence.backend.dto.InvestigationContext;
import com.logintelligence.backend.service.AiAnalysisService;
import com.logintelligence.backend.service.InvestigationContextService;

@RestController
@RequestMapping("/api/v1/incidents")
public class InvestigationController {

    private final InvestigationContextService contextService;
    private final AiAnalysisService analysisService;

    public InvestigationController(
            InvestigationContextService contextService,
            AiAnalysisService analysisService) {

        this.contextService = contextService;
        this.analysisService = analysisService;
    }

    @GetMapping("/{incidentId}/context")
    public ResponseEntity<InvestigationContext> getContext(
            @PathVariable("incidentId") UUID incidentId) {

        return ResponseEntity.ok(
                contextService.buildContext(incidentId));
    }

    @PostMapping("/{incidentId}/analyze")
    public ResponseEntity<AiAnalysisResponse> analyzeIncident(
            @PathVariable("incidentId") UUID incidentId,
            @RequestParam(value = "mode", defaultValue = "local")
            String mode) {

        AiAnalysisResponse response =
                analysisService.analyzeIncident(incidentId, mode);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping("/{incidentId}/analyses")
    public ResponseEntity<Page<AiAnalysisResponse>> getAnalyses(
            @PathVariable("incidentId") UUID incidentId,
            @RequestParam(value = "page", defaultValue = "0")
            int page,
            @RequestParam(value = "size", defaultValue = "20")
            int size) {

        return ResponseEntity.ok(
                analysisService.getIncidentAnalyses(
                        incidentId, page, size));
    }
}
