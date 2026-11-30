import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    allowedHosts: process.env.TRAJECTAI_PREVIEW_HOST ? [process.env.TRAJECTAI_PREVIEW_HOST] : [],
    proxy: { '/api': 'http://localhost:3001' },
  },
});
