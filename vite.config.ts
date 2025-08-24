import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { resolve } from 'path';
import { copyFileSync, mkdirSync } from 'fs';

export default defineConfig({
  plugins: [
    svelte(),
    {
      name: 'copy-extension-files',
      writeBundle() {
        // Copy manifest.json
        copyFileSync(
          resolve(__dirname, 'extension/manifest.json'),
          resolve(__dirname, 'dist/manifest.json')
        );
        
        // Copy icons
        mkdirSync(resolve(__dirname, 'dist/icons'), { recursive: true });
        copyFileSync(
          resolve(__dirname, 'extension/icons/icon-16.svg'),
          resolve(__dirname, 'dist/icons/icon-16.svg')
        );
        copyFileSync(
          resolve(__dirname, 'extension/icons/icon-32.svg'),
          resolve(__dirname, 'dist/icons/icon-32.svg')
        );
        copyFileSync(
          resolve(__dirname, 'extension/icons/icon-48.svg'),
          resolve(__dirname, 'dist/icons/icon-48.svg')
        );
        copyFileSync(
          resolve(__dirname, 'extension/icons/icon-128.svg'),
          resolve(__dirname, 'dist/icons/icon-128.svg')
        );
      }
    }
  ],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'extension/popup/index.html'),
        options: resolve(__dirname, 'extension/options/index.html'),
        'background/service-worker': resolve(__dirname, 'extension/background/service-worker.ts'),
        'content/content': resolve(__dirname, 'extension/content/content.ts')
      },
      output: {
        entryFileNames: (chunkInfo) => {
          const facadeModuleId = chunkInfo.facadeModuleId;
          if (facadeModuleId?.includes('service-worker')) {
            return 'background/service-worker.js';
          }
          if (facadeModuleId?.includes('content.ts')) {
            return 'content/content.js';
          }
          return '[name].js';
        },
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          if (assetInfo.name?.endsWith('.css')) {
            if (assetInfo.name.includes('popup')) {
              return 'popup/styles.css';
            }
            if (assetInfo.name.includes('options')) {
              return 'options/styles.css';
            }
          }
          return 'assets/[name]-[hash][extname]';
        }
      }
    },
    target: 'esnext',
    minify: false // Keep readable for debugging
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'extension')
    }
  }
});