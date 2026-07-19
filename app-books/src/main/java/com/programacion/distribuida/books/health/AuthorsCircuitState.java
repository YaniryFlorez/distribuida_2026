package com.programacion.distribuida.books.health;

import jakarta.enterprise.context.ApplicationScoped;

import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Guarda el último estado conocido de la llamada a app-authors (4.5 y 4.6 del enunciado).
 * BookRest actualiza este valor cada vez que invoca a AuthorRestClient.findByBook:
 * si el fallback se activó (circuito abierto / timeout / error), queda en false y
 * AuthorsServiceHealthCheck reporta DOWN.
 */
@ApplicationScoped
public class AuthorsCircuitState {

    private final AtomicBoolean available = new AtomicBoolean(true);

    public void setAvailable(boolean value) {
        available.set(value);
    }

    public boolean isAvailable() {
        return available.get();
    }
}
