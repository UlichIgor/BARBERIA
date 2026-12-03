import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  // GitHub Pages publishes this project below /BARBERIA/.
  base: '/BARBERIA/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['images/yaro-logo.webp'],
      manifest: {
        id: '/BARBERIA/',
        name: 'BARBERIA YARO',
        short_name: 'YARO',
        description: 'Онлайн-запис до майстра YARO — послуги, вільний час та керування записами.',
        lang: 'uk',
        start_url: '/BARBERIA/',
        scope: '/BARBERIA/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0b0b0a',
        theme_color: '#0b0b0a',
        icons: [
          {
            src: '/BARBERIA/images/yaro-logo.webp',
            sizes: 'any',
            type: 'image/webp',
            purpose: 'any'
          }
        ]
      },
      workbox: {
        // Cache only the app shell and compiled assets. Never cache Supabase/API responses.
        globPatterns: ['**/*.{html,js,css,webmanifest}'],
        importScripts: ['push-handler.js'],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true
      }
    })
  ],
  // Keep source maps available so production stack traces can be mapped to source files.
  build: { sourcemap: true },
});
