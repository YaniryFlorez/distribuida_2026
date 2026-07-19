import { useUiStore } from '../store/useUiStore';

// Banner de error simple (6.3 del enunciado): un div con el mensaje y un botón para cerrarlo.
export function ErrorBanner() {
  const errorMessage = useUiStore((state) => state.errorMessage);
  const clearError = useUiStore((state) => state.clearError);

  if (!errorMessage) {
    return null;
  }

  return (
    <div className="error-banner">
      <span>{errorMessage}</span>
      <button className="btn btn-secondary" onClick={clearError}>
        Cerrar
      </button>
    </div>
  );
}
