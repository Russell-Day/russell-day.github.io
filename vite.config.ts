import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  base: '/',
  plugins: [react()],
  build: {
    rollupOptions: {
      // Three pages: the home page, russellday.dev/usage/ and its methodology (real files, so Pages serves them).
      input: {
        main: 'index.html',
        usage: 'usage/index.html',
        methodology: 'usage/methodology/index.html',
      },
    },
  },
  server: {
    allowedHosts: ['wsl-gpu'],
  },
})
