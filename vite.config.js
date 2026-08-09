import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative assets keep the build portable across GitHub Pages (/resume/)
  // and any host that mounts it at /WasXHM/resume/.
  base: './',
  plugins: [react()],
})
