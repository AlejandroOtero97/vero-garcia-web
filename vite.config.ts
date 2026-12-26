import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Rutas relativas: la web funciona igual en un dominio propio o en una subcarpeta.
  base: './',
  plugins: [react()],
})
