package com.programacion.distribuida.books.health;

import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.eclipse.microprofile.health.HealthCheck;
import org.eclipse.microprofile.health.HealthCheckResponse;
import org.eclipse.microprofile.health.Readiness;

/**
 * 4.5 del enunciado: verifica disponibilidad de app-authors.
 * Si el circuit breaker de AuthorRestClient.findByBook está abierto (o la última
 * llamada cayó en fallback), este check reporta DOWN.
 */
@ApplicationScoped
@Readiness
public class AuthorsServiceHealthCheck implements HealthCheck {

    @Inject
    AuthorsCircuitState circuitState;

    @Override
    public HealthCheckResponse call() {
        return circuitState.isAvailable()
                ? HealthCheckResponse.up("authors-service")
                : HealthCheckResponse.down("authors-service");
    }
}
