package com.logintelligence.backend.service;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.logintelligence.backend.dto.ServiceRequest;
import com.logintelligence.backend.dto.ServiceResponse;
import com.logintelligence.backend.entity.MonitoredService;
import com.logintelligence.backend.repository.MonitoredServiceRepository;
import com.logintelligence.backend.exception.ResourceNotFoundException;

@Service
@Transactional
public class MonitoredServiceService {

    private final MonitoredServiceRepository repository;

    public MonitoredServiceService(
            MonitoredServiceRepository repository) {
        this.repository = repository;
    }

    // Register a new monitored service
    public ServiceResponse registerService(ServiceRequest request) {

        String serviceName = request.getServiceName().trim();
        String environment = request.getEnvironment().trim();

        // Prevent duplicate registration
        if (repository
                .existsByServiceNameIgnoreCaseAndEnvironmentIgnoreCase(
                        serviceName, environment)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A service with this name and environment already exists."
            );
        }

        MonitoredService service = new MonitoredService();

        service.setServiceName(serviceName);
        service.setEnvironment(environment);
        service.setDescription(request.getDescription());

        MonitoredService savedService = repository.save(service);

        return mapToResponse(savedService);
    }

    // Retrieve all registered services
    @Transactional(readOnly = true)
    public List<ServiceResponse> getAllServices() {

        return repository.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Retrieve a service by ID
    @Transactional(readOnly = true)
    public ServiceResponse getServiceById(UUID id) {

        MonitoredService service = findService(id);

        return mapToResponse(service);
    }

    // Update an existing service
    public ServiceResponse updateService(
            UUID id, ServiceRequest request) {

        MonitoredService service = findService(id);

        String serviceName = request.getServiceName().trim();
        String environment = request.getEnvironment().trim();

        // Prevent duplicates while excluding the current service
        if (repository
                .existsByServiceNameIgnoreCaseAndEnvironmentIgnoreCaseAndIdNot(
                        serviceName, environment, id)) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Another service with this name and environment already exists."
            );
        }

        service.setServiceName(serviceName);
        service.setEnvironment(environment);
        service.setDescription(request.getDescription());

        MonitoredService updatedService = repository.save(service);

        return mapToResponse(updatedService);
    }

    // Find a service or throw an exception
    private MonitoredService findService(UUID id) {

        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Service not found with ID: " + id));
    }

    // Convert Entity into Response DTO
    private ServiceResponse mapToResponse(MonitoredService service) {

        return new ServiceResponse(
                service.getId(),
                service.getServiceName(),
                service.getEnvironment(),
                service.getDescription(),
                service.getCreatedAt()
        );
    }
}