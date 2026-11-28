import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // The site is served from the root of its custom domain (set in Settings → Pages), so files
  // load from '/'. Without a custom domain, GitHub Pages serves it from /talest/ instead and
  // this would need to be '/talest/' for production builds.
  base: '/',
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
})
