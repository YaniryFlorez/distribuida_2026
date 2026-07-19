import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { booksService } from '../services/booksService';
import type { Book } from '../types/entities';

export function BookDetailPage() {
  const { isbn } = useParams<{ isbn: string }>();
  const navigate = useNavigate();
  const [book, setBook] = useState<Book | null>(null);

  useEffect(() => {
    if (isbn) {
      booksService.findByIsbn(isbn).then(setBook);
    }
  }, [isbn]);

  const handleDelete = () => {
    if (!book) {
      return;
    }
    if (!window.confirm('¿Eliminar este libro?')) {
      return;
    }
    booksService.remove(book.isbn).then(() => navigate('/books'));
  };

  if (!book) {
    return (
      <section className="panel">
        <p>Libro no encontrado.</p>
        <Link to="/books">Volver a libros</Link>
      </section>
    );
  }

  return (
    <section className="panel">
      <h2>Detalle de libro</h2>
      <dl className="detail">
        <dt>ISBN</dt>
        <dd>{book.isbn}</dd>
        <dt>Título</dt>
        <dd>{book.title}</dd>
        <dt>Precio</dt>
        <dd>{book.price}</dd>
        <dt>Autores</dt>
        <dd>{book.authors.map((author) => author.name).join(', ') || 'Sin autores'}</dd>
        <dt>Inventario vendido</dt>
        <dd>{book.inventorySold ?? '-'}</dd>
        <dt>Inventario disponible</dt>
        <dd>{book.inventorySupplied ?? '-'}</dd>
      </dl>
      <div className="actions">
        <Link to="/books">Volver</Link>
        <button className="btn btn-danger" onClick={handleDelete}>
          Eliminar
        </button>
      </div>
    </section>
  );
}
