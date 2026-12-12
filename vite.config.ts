import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  base: '/',
  plugins: [react()],
  build: {
    rollupOptions: {
      // Two pages: the home page and russellday.dev/usage/ (a real file, so Pages serves it).
      input: {
        main: 'index.html',
        usage: 'usage/index.html',
      },
    },
  },
  server: {
    allowedHosts: ['wsl-gpu'],
  },
})
