import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/BARBERIA/',
  plugins: [react()],
  // Keep source maps available so production stack traces can be mapped to source files.
  build: { sourcemap: true },
});
