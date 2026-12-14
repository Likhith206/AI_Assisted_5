import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Recharts (with its React/d3 deps) is ~550 kB minified, ~157 kB gzipped.
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        // Keep the charting library in its own cacheable chunk.
        manualChunks: { charts: ['recharts'] },
      },
    },
  },
});
