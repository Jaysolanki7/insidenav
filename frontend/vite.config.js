import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    host: true,
    allowedHosts: [
      "divided-docs-sat-reaches.trycloudflare.com"
    ],
    proxy: {
      '/api': {
        target: 'https://backend-tau-seven-97.vercel.app',
        changeOrigin: true,
      },
    },
  },
})
