package com.programacion.distribuida.authors.health;

import io.agroal.api.AgroalDataSource;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.eclipse.microprofile.health.HealthCheck;
import org.eclipse.microprofile.health.HealthCheckResponse;
import org.eclipse.microprofile.health.Liveness;
import org.eclipse.microprofile.health.Readiness;

import java.sql.Connection;
import java.sql.Statement;

/**
 * Verifica la conexión a PostgreSQL. Se usa tanto para liveness como para readiness
 * (3.5 del enunciado): si la base de datos no responde, el pod se reporta DOWN.
 */
@ApplicationScoped
@Liveness
@Readiness
public class DatabaseHealthCheck implements HealthCheck {

    @Inject
    AgroalDataSource dataSource;

    @Override
    public HealthCheckResponse call() {
        try (Connection connection = dataSource.getConnection();
             Statement statement = connection.createStatement()) {
            statement.execute("SELECT 1");
            return HealthCheckResponse.up("Database connection health check");
        } catch (Exception e) {
            return HealthCheckResponse.down("Database connection health check: " + e.getMessage());
        }
    }
}
