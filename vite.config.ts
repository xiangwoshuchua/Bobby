import { defineConfig } from 'vite'

export default defineConfig({
  // Relative base so Netlify and any subpath hosting keep working.
  base: './',
  server: {
    host: '127.0.0.1',
    port: 3847,
    strictPort: true,
  },
  preview: {
    host: '127.0.0.1',
    port: 3847,
    strictPort: true,
  },
})
