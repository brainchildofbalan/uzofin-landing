import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `base: './'` keeps asset URLs relative, so the build works on Vercel,
// Netlify and in a GitHub Pages sub-folder without extra config.
export default defineConfig({
  base: './',
  plugins: [react()],
  css: {
    preprocessorOptions: {
      scss: {
        // Every component stylesheet gets the tokens and mixins for free.
        additionalData: (source, file) =>
          file.replace(/\\/g, '/').includes('/styles/')
            ? source
            : `@use "@styles/tools" as *;\n${source}`,
      },
    },
  },
  resolve: {
    alias: { '@': '/src', '@styles': new URL('./src/styles', import.meta.url).pathname },
  },
});
