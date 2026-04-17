import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Set base to your GitHub repo name for Pages deployment
  base: '/finnder/',
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    globals: true,
    env: {
      VITE_GOOGLE_PLACES_API_KEY: 'test-api-key',
    },
  },
})
