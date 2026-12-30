import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'fs'
import path from 'path'
import vibegarden from 'vibegarden/vite'
import {
  DEFAULT_SITE_URL,
  extractDivinationKeys,
  generateSitemapXml,
} from './src/config/sitemap.ts'

function sitemapPlugin(): Plugin {
  const constantsPath = path.resolve(import.meta.dirname, './src/config/constants.ts')
  let resolvedSiteUrl = process.env.VITE_SITE_URL || DEFAULT_SITE_URL

  const buildXml = () => {
    const source = fs.readFileSync(constantsPath, 'utf-8')
    const divinationKeys = extractDivinationKeys(source)
    return generateSitemapXml({ siteUrl: resolvedSiteUrl, divinationKeys })
  }

  return {
    name: 'generate-sitemap',
    configResolved(config) {
      resolvedSiteUrl =
        config.env.VITE_SITE_URL?.trim() ||
        process.env.VITE_SITE_URL?.trim() ||
        DEFAULT_SITE_URL
    },
    configureServer(server) {
      server.middlewares.use('/sitemap.xml', (_req, res) => {
        res.setHeader('Content-Type', 'application/xml; charset=utf-8')
        res.end(buildXml())
      })
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: buildXml(),
      })
    },
  }
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    sitemapPlugin(),
    vibegarden(),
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
