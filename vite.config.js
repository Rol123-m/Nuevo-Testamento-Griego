import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // GitHub Pages publica el proyecto bajo /Nuevo-Testamento-Griego/
  base: '/Nuevo-Testamento-Griego/',
  plugins: [react()],
  server: {
    host: true,
    port: 3000,
    allowedHosts: true,
  },
  preview: {
    host: true,
    port: 3000,
    allowedHosts: true,
  },
})
