import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// /api requests are forwarded to the backend (same origin for the browser)
const apiProxy = {
  '/api': {
    target: process.env.BACKEND_URL || 'http://localhost:3001',
    changeOrigin: true,
  },
}

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: apiProxy,
  },
  // Used on the server: npx vite preview
  // nginx on the server (port 1079) forwards / to 5173 and /api/ to 3001
  preview: {
    host: '127.0.0.1', // only nginx connects, not exposed externally
    port: Number(process.env.FRONTEND_PORT) || 5173,
    strictPort: true,
    allowedHosts: [
      'ndbstr.nttdata-solutions.com',
      'btzs012039.solco.global.nttdata.com',
      'btzs012039',
      'localhost',
    ],
    proxy: apiProxy,
  },
})
