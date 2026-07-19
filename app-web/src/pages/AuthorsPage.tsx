import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authorsService } from '../services/authorsService';
import type { Author } from '../types/entities';

export function AuthorsPage() {
  const [authors, setAuthors] = useState<Author[]>([]);
  const [name, setName] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  const loadAuthors = () => {
    authorsService.findAll().then(setAuthors);
  };

  useEffect(() => {
    loadAuthors();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName('');
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) {
      return;
    }

    const request = editingId
      ? authorsService.update(editingId, { name })
      : authorsService.create({ name });

    request.then(() => {
      resetForm();
      loadAuthors();
    });
  };

  const handleEdit = (author: Author) => {
    setEditingId(author.id);
    setName(author.name);
  };

  const handleDelete = (id: number) => {
    if (!window.confirm('¿Eliminar este autor?')) {
      return;
    }
    authorsService.remove(id).then(loadAuthors);
  };

  return (
    <section className="panel">
      <div className="panel-header">
        <h2>Autores</h2>
      </div>

      <form className="form" onSubmit={handleSubmit}>
        <input
          className="input"
          placeholder="Nombre del autor"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <button className="btn" type="submit">
          {editingId ? 'Guardar' : 'Crear'}
        </button>
        {editingId && (
          <button className="btn btn-secondary" type="button" onClick={resetForm}>
            Cancelar
          </button>
        )}
      </form>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {authors.length === 0 ? (
              <tr>
                <td colSpan={3} className="empty">
                  Sin resultados
                </td>
              </tr>
            ) : (
              authors.map((author) => (
                <tr key={author.id}>
                  <td>{author.id}</td>
                  <td>{author.name}</td>
                  <td className="actions">
                    <Link to={`/authors/${author.id}`}>Ver</Link>
                    <button className="btn btn-secondary" onClick={() => handleEdit(author)}>
                      Editar
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(author.id)}>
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
