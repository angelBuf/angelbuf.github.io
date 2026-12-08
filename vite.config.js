import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// User site: served from https://angelbuf.github.io/
export default defineConfig({
  base: '/',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1200 },
})
