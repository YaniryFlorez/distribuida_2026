import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { booksService } from '../services/booksService';
import type { Book } from '../types/entities';

const emptyForm = { isbn: '', title: '', price: '' };

export function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingIsbn, setEditingIsbn] = useState<string | null>(null);

  const loadBooks = () => {
    booksService.findAll().then(setBooks);
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const resetForm = () => {
    setEditingIsbn(null);
    setForm(emptyForm);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.isbn.trim() || !form.title.trim()) {
      return;
    }

    const input = { isbn: form.isbn, title: form.title, price: Number(form.price) || 0 };
    const request = editingIsbn
      ? booksService.update(editingIsbn, input)
      : booksService.create(input);

    request.then(() => {
      resetForm();
      loadBooks();
    });
  };

  const handleEdit = (book: Book) => {
    setEditingIsbn(book.isbn);
    setForm({ isbn: book.isbn, title: book.title, price: String(book.price) });
  };

  const handleDelete = (isbn: string) => {
    if (!window.confirm('¿Eliminar este libro?')) {
      return;
    }
    booksService.remove(isbn).then(loadBooks);
  };

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Libros</h2>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <input
          className="input"
          placeholder="ISBN"
          value={form.isbn}
          disabled={editingIsbn !== null}
          onChange={(event) => setForm({ ...form, isbn: event.target.value })}
        />
        <input
          className="input"
          placeholder="Título"
          value={form.title}
          onChange={(event) => setForm({ ...form, title: event.target.value })}
        />
        <input
          className="input"
          placeholder="Precio"
          type="number"
          step="0.01"
          value={form.price}
          onChange={(event) => setForm({ ...form, price: event.target.value })}
        />
        <button className="btn" type="submit">
          {editingIsbn ? 'Guardar' : 'Crear'}
        </button>
        {editingIsbn && (
          <button className="btn btn-secondary" type="button" onClick={resetForm}>
            Cancelar
          </button>
        )}
      </form>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>ISBN</th>
              <th>Título</th>
              <th>Precio</th>
              <th>Autores</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {books.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty">
                  Sin resultados
                </td>
              </tr>
            ) : (
              books.map((book) => (
                <tr key={book.isbn}>
                  <td>{book.isbn}</td>
                  <td>{book.title}</td>
                  <td>{book.price}</td>
                  <td>{book.authors.map((author) => author.name).join(', ')}</td>
                  <td className="actions">
                    <Link to={`/books/${book.isbn}`}>Ver</Link>
                    <button className="btn btn-secondary" onClick={() => handleEdit(book)}>
                      Editar
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(book.isbn)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
