package com.programacion.distribuida.authors.rest;

import com.programacion.distribuida.authors.db.Author;
import com.programacion.distribuida.authors.dtos.AuthorDto;
import com.programacion.distribuida.authors.repo.AuthorRepository;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriBuilder;
import org.eclipse.microprofile.config.inject.ConfigProperty;

import java.util.List;
import java.util.concurrent.atomic.AtomicInteger;

@Path("/authors")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
// Necesario para que /{id} (PUT) modifique la entidad ya cargada dentro de la MISMA
// transacción (si no, findByIdOptional confirma su propia transacción corta gracias al
// @Transactional de AuthorRepository, la entidad queda "detached" y el setName() posterior
// no se guarda en la base, aunque la respuesta HTTP muestre el valor nuevo).
@Transactional
public class AuthorRest {

    @Inject
    AuthorRepository authorRepository;

    @Inject
    @ConfigProperty(name = "quarkus.http.port")
    Integer httpPort;

    // Contador usado únicamente para simular fallos intermitentes en /find/{isbn}
    // y así poder demostrar el retry / circuit breaker desde app-books (ver 3.2 y 4.6 del enunciado).
    private final AtomicInteger index = new AtomicInteger(1);

    @GET
    public List<Author> findAll() {
        return authorRepository.listAll();
    }

    @GET
    @Path("/{id}")
    public Response getById(@PathParam("id") Integer id) {
        // Se arma un AuthorDto nuevo (no se muta "it") para no dejar el nombre con el
        // puerto pegado guardado en la base: la clase es @Transactional y cualquier
        // cambio sobre la entidad manejada se haría dirty-checking y se persistiría solo.
        return authorRepository.findByIdOptional(id)
                .map(it -> AuthorDto.builder()
                        .id(it.getId())
                        .name(it.getName() + " - " + httpPort)
                        .build())
                .map(Response::ok)
                .orElse(Response.status(Response.Status.NOT_FOUND))
                .build();
    }

    @GET
    @Path("/find/{isbn}")
    public List<AuthorDto> findByBook(@PathParam("isbn") String isbn) {
        // Falla 1 de cada 4 intentos (antes era 4 de cada 5): suficiente para ejercitar el
        // @Retry de app-books de vez en cuando, sin disparar el circuit breaker en casi
        // cada carga de /books (con 3 libros y requestVolumeThreshold=3 alcanzaba para
        // abrir el circuito casi siempre). Para probar el circuito "de verdad" (abierto +
        // health check DOWN), lo indicado sigue siendo detener/escalar a 0 app-authors.
        int valor = index.getAndIncrement();
        if (valor % 4 == 0) {
            String msg = String.format("Intento %d, generando error simulado", valor);
            System.out.println("author*** " + msg);
            throw new RuntimeException(msg);
        }
        return authorRepository.findByBook(isbn)
                .stream()
                .map(it -> AuthorDto.builder()
                        .id(it.getId())
                        .name(it.getName() + " - " + httpPort)
                        .build())
                .toList();
    }

    @POST
    public Response create(Author author) {
        authorRepository.persist(author);
        var uri = UriBuilder.fromUri("/authors/{id}").build(author.getId());
        return Response.created(uri).entity(author).build();
    }

    @PUT
    @Path("/{id}")
    public Response update(@PathParam("id") Integer id, Author author) {
        return authorRepository.findByIdOptional(id)
                .map(existing -> {
                    existing.setName(author.getName());
                    return Response.ok(existing).build();
                })
                .orElse(Response.status(Response.Status.NOT_FOUND).build());
    }

    @DELETE
    @Path("/{id}")
    public Response delete(@PathParam("id") Integer id) {
        boolean deleted = authorRepository.deleteById(id);
        return deleted
                ? Response.noContent().build()
                : Response.status(Response.Status.NOT_FOUND).build();
    }

}
