import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(({command, isPreview}) => ({
  // GitHub Pages serves the site from /<repo-name>/, local dev stays at /
  base: command === 'build' || isPreview ? '/Piano.ai/' : '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    },
  },
}));
