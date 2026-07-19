import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Dev local SIN Traefik: `npm run dev` corre en :5173 y estos backends
    // normalmente se levantan directo con el IDE/gradlew en sus puertos clásicos
    // (8070/8080/8090). El proxy imita el mismo stripprefix que hacen Traefik
    // (Consul) y Nginx en producción, para que el código de src/services/api.ts
    // no tenga que cambiar entre entornos.
    proxy: {
      '/app-authors': {
        target: 'http://localhost:8070',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/app-authors/, ''),
      },
      '/app-books': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/app-books/, ''),
      },
      '/app-customers': {
        target: 'http://localhost:8090',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/app-customers/, ''),
      },
    },
  },
})
