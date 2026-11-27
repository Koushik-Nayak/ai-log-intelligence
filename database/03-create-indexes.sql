-- Connect to log_intelligence_db.
-- Execute after Spring Boot creates the database tables.

CREATE UNIQUE INDEX IF NOT EXISTS uq_services_name_environment
ON public.services (
    LOWER(TRIM(service_name)),
    LOWER(TRIM(environment))
);
