import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  server: {
    // En desarrollo, el front y la API corren en puertos distintos.
    // El proxy evita CORS sin sumar dependencias al backend.
    proxy: {
      '/productos': 'http://localhost:3000',
    },
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/setupTests.ts'],
    passWithNoTests: true,
  },
});
