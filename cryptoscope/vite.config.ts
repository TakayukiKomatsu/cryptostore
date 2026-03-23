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
  server: {
    // WHY: CoinGecko's free API doesn't send CORS headers, so browsers block
    // requests made directly from localhost. The proxy intercepts any request
    // to /coingecko/* and forwards it to api.coingecko.com server-side —
    // the browser never sees a cross-origin request, so CORS never fires.
    proxy: {
      '/coingecko': {
        target: 'https://api.coingecko.com',
        changeOrigin: true,
        // WHY: Strip the /coingecko prefix before forwarding so
        // /coingecko/api/v3/coins/markets → api.coingecko.com/api/v3/coins/markets
        rewrite: (path) => path.replace(/^\/coingecko/, ''),
      },
    },
  },
})
