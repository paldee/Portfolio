import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  build: {
    inlineStylesheets: 'auto',
  },
  server: {
    host: '127.0.0.1',
    port: 4321,
  },
});
