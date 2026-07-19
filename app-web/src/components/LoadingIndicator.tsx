import { useUiStore } from '../store/useUiStore';

// Indicador de carga simple (6.3 del enunciado): solo texto, sin animaciones complejas.
export function LoadingIndicator() {
  const pendingRequests = useUiStore((state) => state.pendingRequests);

  if (pendingRequests === 0) {
    return null;
  }

  return <p className="loading">Cargando...</p>;
}
