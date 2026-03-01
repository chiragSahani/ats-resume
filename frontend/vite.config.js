import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth':    'http://localhost:5000',
      '/resume':  'http://localhost:5000',
      '/contact': 'http://localhost:5000',
    },
  },
})
