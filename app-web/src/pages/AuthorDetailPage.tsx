import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { authorsService } from '../services/authorsService';
import type { Author } from '../types/entities';

export function AuthorDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [author, setAuthor] = useState<Author | null>(null);

  useEffect(() => {
    if (id) {
      authorsService.findById(Number(id)).then(setAuthor);
    }
  }, [id]);

  const handleDelete = () => {
    if (!author) {
      return;
    }
    if (!window.confirm('¿Eliminar este autor?')) {
      return;
    }
    authorsService.remove(author.id).then(() => navigate('/authors'));
  };

  if (!author) {
    return (
      <section className="panel">
        <p>Autor no encontrado.</p>
        <Link to="/authors">Volver a autores</Link>
      </section>
    );
  }

  return (
    <section className="panel">
      <h2>Detalle de autor</h2>
      <dl className="detail">
        <dt>ID</dt>
        <dd>{author.id}</dd>
        <dt>Nombre</dt>
        <dd>{author.name}</dd>
      </dl>
      <div className="actions">
        <Link to="/authors">Volver</Link>
        <button className="btn btn-danger" onClick={handleDelete}>
          Eliminar
        </button>
      </div>
    </section>
  );
}
