import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src')
    }
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
              priority: 30,
            },
            {
              name: 'radix-vendor',
              test: /node_modules[\\/]@radix-ui[\\/]/,
              priority: 25,
            },
            {
              name: 'iztro-vendor',
              test: /node_modules[\\/]iztro[\\/]/,
              priority: 20,
            },
            {
              name: 'lunar-vendor',
              test: /node_modules[\\/]lunar-javascript[\\/]/,
              priority: 20,
            },
            {
              name: 'markdown-vendor',
              test: /node_modules[\\/](markdown-it|entities|linkify-it|mdurl|uc\.micro)[\\/]/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    allowedHosts: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
      '/health': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
})
