import { Link } from 'react-router-dom';

export function HomePage() {
  return (
    <section className="panel">
      <h2>Bienvenido a la biblioteca</h2>
      <p className="home-lead">
        Administra el catálogo de autores, libros y clientes de la colección desde un mismo
        lugar. Elige una sección para empezar.
      </p>

      <ul className="quick-links">
        <li>
          <Link className="quick-link" to="/authors">
            Autores
            <span>Ver, crear y editar autores</span>
          </Link>
        </li>
        <li>
          <Link className="quick-link" to="/books">
            Libros
            <span>Catálogo con autores e inventario</span>
          </Link>
        </li>
        <li>
          <Link className="quick-link" to="/customers">
            Clientes
            <span>Registro de clientes</span>
          </Link>
        </li>
      </ul>
    </section>
  );
}
