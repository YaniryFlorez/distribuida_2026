import { NavLink, Outlet } from 'react-router-dom';
import { LoadingIndicator } from './LoadingIndicator';
import { ErrorBanner } from './ErrorBanner';
import biblioBg from '../assets/biblio.jpg';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? 'nav-link nav-link-active' : 'nav-link';

export function Layout() {
  return (
    <>
      {/* Fondo fijo de toda la app, sin blur ni velo: la foto se ve nítida
          detrás de los paneles/recuadros. */}
      <div
        className="page-background"
        style={{ backgroundImage: `url(${biblioBg})` }}
        aria-hidden="true"
      />

      <main className="app">
        <header className="app-header">
          <div className="brand">
            <svg
              className="brand-icon"
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M3 5.5C3 4.7 3.7 4 4.5 4H11v16H4.5c-.8 0-1.5-.7-1.5-1.5v-13Z" />
              <path d="M21 5.5c0-.8-.7-1.5-1.5-1.5H13v16h6.5c.8 0 1.5-.7 1.5-1.5v-13Z" />
              <path d="M11 4c0 0 1-.5 1 0s1 0 1 0" />
            </svg>
            <div className="brand-text">
              <h1>Books App</h1>
              <p className="brand-tagline">Catálogo y biblioteca digital</p>
            </div>
          </div>

          <nav className="nav">
            <NavLink to="/" className={navLinkClass} end>
              Inicio
            </NavLink>
            <NavLink to="/authors" className={navLinkClass}>
              Autores
            </NavLink>
            <NavLink to="/books" className={navLinkClass}>
              Libros
            </NavLink>
            <NavLink to="/customers" className={navLinkClass}>
              Clientes
            </NavLink>
          </nav>
        </header>

        <ErrorBanner />
        <LoadingIndicator />

        <Outlet />
      </main>
    </>
  );
}
