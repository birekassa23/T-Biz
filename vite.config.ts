import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/') || id.includes('node_modules/react-router-dom/')) {
            return 'vendor-react'
          }
          if (id.includes('node_modules/@tanstack') || id.includes('node_modules/zustand/')) {
            return 'vendor-query'
          }
          if (id.includes('node_modules/lucide-react/') || id.includes('node_modules/i18next/') || id.includes('node_modules/react-i18next/')) {
            return 'vendor-ui'
          }
        },
      },
    },
  },

})

