import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Unwrap CSS @layer blocks in the final bundle (Tailwind v4 emits layers in exact
 * cascade order: properties -> theme -> base -> components -> utilities).
 * Prevents older Android System WebViews (< Chrome 99) from discarding all styles.
 */
function unwrapCssLayers(css: string): string {
  let out = ''
  let i = 0

  while (i < css.length) {
    if (css.startsWith('@layer', i)) {
      const nextChar = css[i + 6]
      if (nextChar === ' ' || nextChar === '\t' || nextChar === '{') {
        let j = i + 6
        while (j < css.length && css[j] !== '{' && css[j] !== ';') j++
        if (css[j] === ';') {
          i = j + 1
          continue
        }
        if (css[j] === '{') {
          let depth = 1
          let k = j + 1
          while (k < css.length && depth > 0) {
            if (css[k] === '{') depth++
            else if (css[k] === '}') depth--
            k++
          }
          if (depth === 0) {
            out += css.slice(j + 1, k - 1)
            i = k
            continue
          }
        }
      }
    }
    out += css[i]
    i++
  }

  return out
}

function legacyCssCompatPlugin(): Plugin {
  return {
    name: 'tbiz-legacy-css-compat',
    enforce: 'post',
    generateBundle(_options, bundle) {
      for (const item of Object.values(bundle)) {
        if (item.type === 'asset' && item.fileName.endsWith('.css') && typeof item.source === 'string') {
          item.source = unwrapCssLayers(item.source)
        }
      }
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    legacyCssCompatPlugin(),
  ],
  build: {
    // Broad compatibility for older Android WebViews (Chrome 66+) as well as modern devices
    target: ['es2019', 'chrome66'],
    cssTarget: 'chrome66',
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
