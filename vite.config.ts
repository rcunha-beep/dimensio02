import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Utilizar './' permite que o deploy funcione em qualquer repositório (ex: /meu-repo/)
  // sem precisar especificar o nome exato aqui.
  base: './',
});