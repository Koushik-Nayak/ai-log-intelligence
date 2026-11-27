package com.logintelligence.backend.controller;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.logintelligence.backend.dto.ServiceRequest;
import com.logintelligence.backend.dto.ServiceResponse;
import com.logintelligence.backend.service.MonitoredServiceService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/services")
public class MonitoredServiceController {

    private final MonitoredServiceService service;

    public MonitoredServiceController(
            MonitoredServiceService service) {
        this.service = service;
    }

    // Register a new service
    @PostMapping
    public ResponseEntity<ServiceResponse> registerService(
            @Valid @RequestBody ServiceRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.registerService(request));
    }

    // Retrieve all registered services
    @GetMapping
    public ResponseEntity<List<ServiceResponse>> getAllServices() {

        return ResponseEntity.ok(service.getAllServices());
    }

    // Retrieve a service by ID
    @GetMapping("/{id}")
    public ResponseEntity<ServiceResponse> getServiceById(
            @PathVariable("id") UUID id) {

        return ResponseEntity.ok(service.getServiceById(id));
    }

    // Update an existing service
    @PutMapping("/{id}")
    public ResponseEntity<ServiceResponse> updateService(
            @PathVariable("id") UUID id,
            @Valid @RequestBody ServiceRequest request) {

        return ResponseEntity.ok(
                service.updateService(id, request));
    }
}