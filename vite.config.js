import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    // Exporting a master takes an exclusive Windows file lock. Only the
    // embedded movie in public/studio needs to trigger a site refresh.
    watch: { ignored: ['**/Ram-Lokesh-Showreel*.mp4', '**/Ram-Lokesh-Portfolio.html'] },
    // host: '0.0.0.0' // uncomment if you need external access
  },
})
