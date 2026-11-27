
package com.logintelligence.backend.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.logintelligence.backend.dto.dashboard.DashboardSummaryResponse;
import com.logintelligence.backend.dto.dashboard.LogTrendResponse;
import com.logintelligence.backend.service.DashboardService;

@RestController
@RequestMapping("/api/v1/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(
            DashboardService dashboardService) {

        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    public DashboardSummaryResponse getSummary() {

        return dashboardService.getSummary();
    }

    @GetMapping("/log-trends")
    public List<LogTrendResponse> getLogTrends() {

        return dashboardService.getLogTrends();
    }
}
