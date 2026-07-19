-- Amplía los datos de prueba a 10 autores y 10 libros (3.1/4.1 del enunciado piden mínimo 3).
-- Se agrega como migración NUEVA (no se tocan V1_0_0/V1_0_1/V1_0_3) porque Flyway guarda un
-- checksum de cada script ya aplicado: editar uno existente rompe la validación en el próximo
-- arranque. Los ids de "authors" son IDENTITY, así que las relaciones en book_author se arman
-- con subconsultas por nombre en vez de asumir un id fijo.

-- 7 autores nuevos (ya había 3: Borges, García Márquez, Allende)
INSERT INTO authors (name) VALUES ('Julio Cortázar');
INSERT INTO authors (name) VALUES ('Mario Vargas Llosa');
INSERT INTO authors (name) VALUES ('Pablo Neruda');
INSERT INTO authors (name) VALUES ('Octavio Paz');
INSERT INTO authors (name) VALUES ('Laura Esquivel');
INSERT INTO authors (name) VALUES ('Roberto Bolaño');
INSERT INTO authors (name) VALUES ('Elena Poniatowska');

-- 7 libros nuevos (ya había 3: Ficciones, Cien años de soledad, La casa de los espíritus)
INSERT INTO books (isbn, title, price, version) VALUES ('978-84-206-3134-1', 'Rayuela', 21.50, 0);
INSERT INTO books (isbn, title, price, version) VALUES ('978-84-663-2582-8', 'La ciudad y los perros', 19.90, 0);
INSERT INTO books (isbn, title, price, version) VALUES ('978-84-206-6250-5', 'Veinte poemas de amor y una canción desesperada', 12.75, 0);
INSERT INTO books (isbn, title, price, version) VALUES ('978-968-411-696-6', 'El laberinto de la soledad', 17.25, 0);
INSERT INTO books (isbn, title, price, version) VALUES ('978-968-411-338-5', 'Como agua para chocolate', 15.40, 0);
INSERT INTO books (isbn, title, price, version) VALUES ('978-84-339-7024-3', 'Los detectives salvajes', 22.90, 0);
INSERT INTO books (isbn, title, price, version) VALUES ('978-968-411-825-0', 'La noche de Tlatelolco', 14.60, 0);

-- Inventario para los 7 libros nuevos (igual que V1_0_2 para los 3 originales)
INSERT INTO inventories (book_isbn, supplied, sold, version) VALUES ('978-84-206-3134-1', 120, 55, 0);
INSERT INTO inventories (book_isbn, supplied, sold, version) VALUES ('978-84-663-2582-8', 90, 40, 0);
INSERT INTO inventories (book_isbn, supplied, sold, version) VALUES ('978-84-206-6250-5', 60, 28, 0);
INSERT INTO inventories (book_isbn, supplied, sold, version) VALUES ('978-968-411-696-6', 70, 33, 0);
INSERT INTO inventories (book_isbn, supplied, sold, version) VALUES ('978-968-411-338-5', 110, 62, 0);
INSERT INTO inventories (book_isbn, supplied, sold, version) VALUES ('978-84-339-7024-3', 85, 30, 0);
INSERT INTO inventories (book_isbn, supplied, sold, version) VALUES ('978-968-411-825-0', 50, 21, 0);

-- Relación many-to-many book_author: la mayoría de libros nuevos tiene 1 autor "principal",
-- pero se agregan 3 libros con 2 autores y 3 autores con 2 libros para dejar demostrado que
-- un autor puede tener varios libros y un libro puede tener varios autores (algunas de estas
-- coautorías son ilustrativas para la demo, no bibliográficamente exactas).

-- 1 autor por libro (los otros 4 libros nuevos)
INSERT INTO book_author (books_isbn, authors_id)
SELECT '978-84-206-6250-5', id FROM authors WHERE name = 'Pablo Neruda';
INSERT INTO book_author (books_isbn, authors_id)
SELECT '978-968-411-696-6', id FROM authors WHERE name = 'Octavio Paz';
INSERT INTO book_author (books_isbn, authors_id)
SELECT '978-968-411-338-5', id FROM authors WHERE name = 'Laura Esquivel';

-- Rayuela: Cortázar + Borges (Borges pasa a tener 2 libros)
INSERT INTO book_author (books_isbn, authors_id)
SELECT '978-84-206-3134-1', id FROM authors WHERE name = 'Julio Cortázar';
INSERT INTO book_author (books_isbn, authors_id)
SELECT '978-84-206-3134-1', id FROM authors WHERE name = 'Jorge Luis Borges';

-- La ciudad y los perros: Vargas Llosa (primer libro de Vargas Llosa)
INSERT INTO book_author (books_isbn, authors_id)
SELECT '978-84-663-2582-8', id FROM authors WHERE name = 'Mario Vargas Llosa';

-- Los detectives salvajes: Bolaño + Vargas Llosa (Vargas Llosa pasa a tener 2 libros)
INSERT INTO book_author (books_isbn, authors_id)
SELECT '978-84-339-7024-3', id FROM authors WHERE name = 'Roberto Bolaño';
INSERT INTO book_author (books_isbn, authors_id)
SELECT '978-84-339-7024-3', id FROM authors WHERE name = 'Mario Vargas Llosa';

-- La noche de Tlatelolco: Poniatowska + García Márquez (García Márquez pasa a tener 2 libros)
INSERT INTO book_author (books_isbn, authors_id)
SELECT '978-968-411-825-0', id FROM authors WHERE name = 'Elena Poniatowska';
INSERT INTO book_author (books_isbn, authors_id)
SELECT '978-968-411-825-0', id FROM authors WHERE name = 'Gabriel García Márquez';
