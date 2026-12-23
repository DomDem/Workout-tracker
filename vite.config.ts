import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'
import { defineConfig } from 'vite'

import pkg from './package.json' with { type: 'json' }
import { VitePWA } from 'vite-plugin-pwa'

// GitHub Pages serves the app from https://domdem.github.io/Workout-tracker/
const base = '/Workout-tracker/'

function gitCommit(): string {
  try {
    return execSync('git rev-parse --short HEAD').toString().trim()
  } catch {
    return 'dev'
  }
}

export default defineConfig({
  base,
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __APP_COMMIT__: JSON.stringify(gitCommit()),
  },
  build: {
    // Framework7 + React + Dexie land in one ~630 kB chunk; it's precached once for offline use.
    chunkSizeWarningLimit: 700,
  },
  plugins: [
    react(),
    VitePWA({
      // The app shows its own "new version" banner (src/components/UpdateBanner.tsx).
      registerType: 'prompt',
      injectRegister: false,
      pwaAssets: { config: true, overrideManifestIcons: true },
      manifest: {
        name: 'Tréningový zápisník',
        short_name: 'Tréning',
        description: 'Zapisovanie silových tréningov a sledovanie progresu.',
        lang: 'sk',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#0d0d0c',
        background_color: '#0d0d0c',
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // Launch screens are only read by iOS when adding to the home screen.
        globIgnores: ['**/apple-splash-*'],
      },
    }),
  ],
})
