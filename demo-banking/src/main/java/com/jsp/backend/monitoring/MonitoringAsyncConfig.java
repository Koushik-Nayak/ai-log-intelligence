package com.jsp.backend.monitoring;

import java.util.concurrent.Executor;
import java.util.concurrent.ThreadPoolExecutor;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

@Configuration
@EnableAsync
public class MonitoringAsyncConfig {

    @Bean(name = "monitoringExecutor")
    public Executor monitoringExecutor() {

        ThreadPoolTaskExecutor executor =
                new ThreadPoolTaskExecutor();

        executor.setCorePoolSize(1);
        executor.setMaxPoolSize(2);
        executor.setQueueCapacity(500);
        executor.setThreadNamePrefix("log-monitoring-");

        executor.setRejectedExecutionHandler(
                new ThreadPoolExecutor.DiscardPolicy());

        executor.initialize();

        return executor;
    }
}