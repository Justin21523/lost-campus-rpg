import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      react: path.resolve(__dirname, './node_modules/react'),
      'react-dom': path.resolve(__dirname, './node_modules/react-dom'),
      '@react-three/fiber': path.resolve(__dirname, './node_modules/@react-three/fiber'),
    },
    dedupe: ['react', 'react-dom', '@react-three/fiber', 'three'],
  },
  optimizeDeps: {
    include: ['@react-three/fiber', '@react-three/drei', '@react-three/rapier', 'three', 'react', 'react-dom'],
  },
  build: {
    target: 'esnext',
    outDir: 'dist',
    assetsInlineLimit: 4096,
    chunkSizeWarningLimit: 2500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three_core';
          if (id.includes('node_modules/@react-three/fiber')) return 'r3f_fiber';
          if (id.includes('node_modules/@react-three/drei')) return 'r3f_drei';
          if (id.includes('node_modules/@react-three/rapier')) return 'r3f_rapier';
          if (id.includes('node_modules/@dimforge/rapier3d-compat')) return 'rapier_wasm';
          if (id.includes('node_modules/leva')) return 'leva';
        },
      },
    },
  },
  server: {
    port: 3000,
    open: true,
    hmr: {
      protocol: 'ws',
      host: 'localhost',
    },
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
});
