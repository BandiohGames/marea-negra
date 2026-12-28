import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // En desarrollo la API corre aparte (npm run dev:api) y se ve en la misma dirección, como al publicar
  server: { proxy: { '/api': 'http://localhost:3021' } },
})
