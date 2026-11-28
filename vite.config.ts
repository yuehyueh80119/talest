import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  // GitHub Pages serves the site from https://yuehyueh80119.github.io/talest/, so production
  // builds load their files from /talest/. The dev server stays at /. With a custom domain,
  // set this back to '/'.
  base: command === 'build' ? '/talest/' : '/',
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        // Libraries (React, Framer Motion, …) in their own file: smaller app chunk,
        // and the browser can keep the vendor file cached when only site content changes.
        codeSplitting: {
          groups: [{ name: 'vendor', test: /node_modules/ }],
        },
      },
    },
  },
}))
