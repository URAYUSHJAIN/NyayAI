import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'home': [
            './src/components/home/Hero',
            './src/components/home/Features',
            './src/components/home/HowItWorks',
            './src/components/home/Stats',
          ],
          'results': [
            './src/components/results/ExplanationCard',
            './src/components/results/DeadlinesList',
            './src/components/results/ActionsList',
            './src/components/results/AudioPlayer',
          ],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
  },
  optimizeDeps: {
    include: ['react', 'react-dom'],
  },
});
