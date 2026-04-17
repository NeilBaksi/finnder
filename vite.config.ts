import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Set base to your GitHub repo name for Pages deployment
  // e.g. if repo is github.com/you/finnder -> base: '/finnder/'
  base: '/finnder/',
})
