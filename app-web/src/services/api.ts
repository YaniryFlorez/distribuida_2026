import axios from 'axios';
import { useUiStore } from '../store/useUiStore';

// Por defecto, mismo origen que sirve la SPA (relativo, sin host):
// - `npm run dev` (:5173): el proxy de vite.config.ts reenvía /app-authors, /app-books
//   y /app-customers a los backends locales (8070/8080/8090).
// - build servido por Nginx (nginx.conf) o detrás de Traefik: ambos ya escuchan en el
//   mismo puerto que sirve la SPA y hacen el mismo stripprefix.
// Se puede forzar un host absoluto con VITE_API_BASE_URL (por ejemplo, en OpenShift
// si la API vive en otro dominio/Route).
const baseURL = import.meta.env.VITE_API_BASE_URL ?? '';

export const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptors centralizados (6.3 del enunciado): loading global + manejo de errores.
api.interceptors.request.use((config) => {
  useUiStore.getState().startRequest();
  return config;
});

api.interceptors.response.use(
  (response) => {
    useUiStore.getState().endRequest();
    return response;
  },
  (error) => {
    useUiStore.getState().endRequest();

    const message =
      error.response?.data?.message ??
      (typeof error.response?.data === 'string' ? error.response.data : null) ??
      error.message ??
      'Ocurrió un error inesperado.';

    useUiStore.getState().setError(message);
    return Promise.reject(error);
  },
);
