package com.programacion.distribuida.books.rest;

import com.programacion.distribuida.books.clients.AuthorRestClient;
import com.programacion.distribuida.books.db.Book;
import com.programacion.distribuida.books.dtos.BookDto;
import com.programacion.distribuida.books.health.AuthorsCircuitState;
import com.programacion.distribuida.books.repo.BookRepository;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.UriBuilder;
import org.eclipse.microprofile.rest.client.inject.RestClient;

import java.util.List;

@Path("/books")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@Transactional
@ApplicationScoped
public class BookRest {

    private static final String AUTHOR_NO_DISPONIBLE = "no-disponible";

    final BookRepository bookRepository;
    final AuthorRestClient client;
    final AuthorsCircuitState circuitState;

    @Inject
    public BookRest(BookRepository bookRepository, @RestClient AuthorRestClient client, AuthorsCircuitState circuitState) {
        this.bookRepository = bookRepository;
        this.client = client; //se pone final para obligar a que se inicialice desde el constructor
        this.circuitState = circuitState;
    }

    @GET
    public List<BookDto> findAll() {
        return bookRepository.streamAll()
                .map(this::toDto)
                .toList();
    }

    @GET
    @Path("/{isbn}")
    public Response findByIsbn(@PathParam("isbn") String isbn) {
        return bookRepository.findByIdOptional(isbn)
                .map(this::toDto)
                .map(Response::ok)
                .orElse(Response.status(Response.Status.NOT_FOUND))
                .build();
    }

    @POST
    public Response create(Book book) {
        bookRepository.persist(book);
        var uri = UriBuilder.fromUri("/books/{isbn}").build(book.getIsbn());
        return Response.created(uri).entity(toDto(book)).build();
    }

    @PUT
    @Path("/{isbn}")
    public Response update(@PathParam("isbn") String isbn, Book book) {
        return bookRepository.findByIdOptional(isbn)
                .map(existing -> {
                    existing.setTitle(book.getTitle());
                    existing.setPrice(book.getPrice());
                    return Response.ok(toDto(existing)).build();
                })
                .orElse(Response.status(Response.Status.NOT_FOUND).build());
    }

    @DELETE
    @Path("/{isbn}")
    public Response delete(@PathParam("isbn") String isbn) {
        boolean deleted = bookRepository.deleteById(isbn);
        return deleted
                ? Response.noContent().build()
                : Response.status(Response.Status.NOT_FOUND).build();
    }

    private BookDto toDto(Book book) {
        // consulta los autores en app-authors vía Stork/Consul (protegido con circuit breaker)
        var authors = client.findByBook(book.getIsbn());
        circuitState.setAvailable(authors.stream().noneMatch(a -> AUTHOR_NO_DISPONIBLE.equals(a.getName())));

        return BookDto.builder()
                .isbn(book.getIsbn())
                .title(book.getTitle())
                .price(book.getPrice())
                .authors(authors)
                .inventorySold(book.getInventory() != null ? book.getInventory().getSold() : null)
                .inventorySupplied(book.getInventory() != null ? book.getInventory().getSupplied() : null)
                .build();
    }

}
