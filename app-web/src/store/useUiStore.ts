import { create } from 'zustand';

// Store global simple (Zustand) para loading + errores (6.3 del enunciado).
// Lo actualizan los interceptors de axios en services/api.ts, así cualquier
// página muestra el spinner / banner sin repetir lógica.
interface UiState {
  pendingRequests: number;
  errorMessage: string | null;
  startRequest: () => void;
  endRequest: () => void;
  setError: (message: string) => void;
  clearError: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  pendingRequests: 0,
  errorMessage: null,
  startRequest: () =>
    set((state) => ({ pendingRequests: state.pendingRequests + 1 })),
  endRequest: () =>
    set((state) => ({ pendingRequests: Math.max(0, state.pendingRequests - 1) })),
  setError: (message) => set({ errorMessage: message }),
  clearError: () => set({ errorMessage: null }),
}));
