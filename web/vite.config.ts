import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins:
  [
    // genera rutas split solo se carga cuando se ve //
    tanstackRouter({ target : 'react', autoCodeSplitting : true }),
    react(),
    tailwindcss()
  ],
  // resuelve el alias @/ con los paths de tsconfig.app.json //
  resolve: {
    tsconfigPaths: true,
  },
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
