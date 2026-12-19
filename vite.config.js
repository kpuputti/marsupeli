import { defineConfig } from 'vite';

export default defineConfig({
  root: 'game',
  base: process.env.VITE_BASE ?? '/marsupeli/',
  build: { outDir: '../dist', emptyOutDir: true, assetsInlineLimit: 0 },
  server: { port: 5173, host: true },
  preview: { port: 4173 },
  test: {
    root: '.',
    include: ['test/unit/**/*.test.js'],
    environment: 'node',
  },
});
