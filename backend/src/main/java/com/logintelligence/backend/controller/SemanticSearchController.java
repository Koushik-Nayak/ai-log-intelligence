
package com.logintelligence.backend.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.logintelligence.backend.dto.SemanticSearchResult;
import com.logintelligence.backend.service.SemanticSearchService;

@RestController
@RequestMapping("/api/v1/logs")
public class SemanticSearchController {

    private final SemanticSearchService semanticSearchService;

    public SemanticSearchController(
            SemanticSearchService semanticSearchService) {

        this.semanticSearchService = semanticSearchService;
    }

    @GetMapping("/semantic-search")
    public ResponseEntity<List<SemanticSearchResult>> searchLogs(

            @RequestParam("query")
            String query,

            @RequestParam(
                    name = "limit",
                    defaultValue = "10")
            int limit,

            @RequestParam(
                    name = "serviceId",
                    required = false)
            UUID serviceId,

            @RequestParam(
                    name = "level",
                    required = false)
            String level,

            @RequestParam(
                    name = "minSimilarity",
                    required = false)
            Double minSimilarity) {

        return ResponseEntity.ok(

                semanticSearchService.search(
                        query,
                        limit,
                        serviceId,
                        level,
                        minSimilarity
                )
        );
    }
}
