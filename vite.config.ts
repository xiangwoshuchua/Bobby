import { defineConfig } from 'vite'

export default defineConfig({
  // Relative base so GitLab Pages project sites work under /<project>/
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
