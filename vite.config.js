import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' para que funcione en GitHub Pages y en cualquier carpeta
export default defineConfig({
  plugins: [react()],
  base: './',
})
