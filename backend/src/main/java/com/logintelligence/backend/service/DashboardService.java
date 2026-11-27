
package com.logintelligence.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.logintelligence.backend.dto.dashboard.DashboardSummaryResponse;
import com.logintelligence.backend.dto.dashboard.LogTrendResponse;
import com.logintelligence.backend.repository.DashboardRepository;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final DashboardRepository dashboardRepository;

    public DashboardService(
            DashboardRepository dashboardRepository) {

        this.dashboardRepository = dashboardRepository;
    }

    public DashboardSummaryResponse getSummary() {

        return dashboardRepository.getSummary();
    }

    public List<LogTrendResponse> getLogTrends() {

        return dashboardRepository.getLogTrends();
    }
}
