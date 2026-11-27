package com.jsp.backend.monitoring;

import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Profile("monitoring-test")
@RequestMapping("/api/monitoring-test")
public class MonitoringTestController {

    @GetMapping("/failure")
    public String simulateFailure() {

        throw new IllegalStateException(
                "Simulated database connection failure");
    }
}