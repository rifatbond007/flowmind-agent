import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Two pages: the landing page at / and the app at /app/.
export default defineConfig({
  appType: 'mpa',
  plugins: [react()],
  build: {
    rolldownOptions: {
      input: { landing: resolve(import.meta.dirname, 'index.html'), app: resolve(import.meta.dirname, 'app/index.html') },
    },
  },
  server: { proxy: { '/api': `http://127.0.0.1:${process.env.PORT ?? 8787}`, '/s/': `http://127.0.0.1:${process.env.PORT ?? 8787}` } },
})
