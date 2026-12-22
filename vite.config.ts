import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { existsSync } from 'node:fs'
import { defineConfig } from 'vite'

// Optional hero art. Decided at build time so the live site never probes for a missing file.
const art = ['lounge.glb', 'lounge-360.jpg'].find(f => existsSync(new URL(`./public/assets/${f}`, import.meta.url))) ?? null

export default defineConfig({
  base: '/campus-meta-safe-space/',
  plugins: [react(), tailwindcss()],
  define: { __LOUNGE_ART__: JSON.stringify(art) },
  build: {
    chunkSizeWarningLimit: 1200,
    rolldownOptions: { output: { codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/](three|@react-three|three-stdlib|postprocessing)[\\/]/ }] } } },
  },
})
