// WHY: TanStack Router's Vite plugin watches src/routes/ and auto-generates
// routeTree.gen.ts — this gives us fully type-safe navigation without manual wiring.
// Tailwind's Vite plugin processes CSS in the same pipeline as JS (no separate build step).
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { TanStackRouterVite } from '@tanstack/router-plugin/vite'
import path from 'path'

export default defineConfig({
  plugins: [
    // WHY: Router plugin MUST come before react plugin so route types are
    // generated before TypeScript sees the import in main.tsx.
    TanStackRouterVite({ target: 'react', autoCodeSplitting: true }),
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
})
