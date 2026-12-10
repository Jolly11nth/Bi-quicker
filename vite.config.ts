import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // GitHub Pages serves this project under /Bi-quicker/.
  base: '/Bi-quicker/',
  plugins: [react()],
  server: { port: 3000, host: '127.0.0.1' },
  preview: { port: 4173, host: '127.0.0.1' },
})
