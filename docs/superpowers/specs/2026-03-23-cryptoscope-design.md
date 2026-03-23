# CryptoScope — Design Spec

**Date:** 2026-03-23
**Status:** Approved
**Project:** CryptoScope — Crypto Market Dashboard
**API:** CoinGecko (free tier, no API key required)

---

## 1. Overview

CryptoScope is a client-side React 19 SPA that displays live cryptocurrency market data. It exists to demonstrate best-practice React architecture in 2026: type-safe routing, server state via TanStack Query, minimal client state via Zustand, and thorough use of React 19 concurrent features.

The app is intentionally a pure SPA (not SSR) because the data is public, SEO is irrelevant for a dashboard, and a pure client-side build is simpler and faster to reason about.

---

## 2. Tech Stack

| Layer | Choice | Reason |
|-------|--------|--------|
| Runtime/PM | Bun | Fastest install + script execution |
| Bundler | Vite 6 | Fast HMR, first-class Bun support |
| Framework | React 19 + TypeScript (strict) | Latest stable React, full type safety |
| Routing | TanStack Router v1 | 100% type-safe routes, params, search params, loaders |
| Server state | TanStack Query v5 | Gold standard for async data: caching, polling, background refetch |
| Client state | Zustand v5 | Lightweight store for UI-only state (watchlist, filters, theme) |
| Charts | Recharts v2 | React-native SVG charts, composable |
| Styles | Tailwind CSS v4 + shadcn/ui | Utility-first CSS + accessible unstyled primitives |
| Validation | Zod | Runtime schema validation of API responses at the network boundary |
| Lint/Format | Biome | Single Rust tool replacing ESLint + Prettier |
| Testing | Vitest + React Testing Library | Co-located with Vite, fast feedback |

---

## 3. Routes

```
/                → MarketsPage
/coins/$coinId   → CoinDetailPage
/watchlist       → WatchlistPage
```

All routes use TanStack Router's `createFileRoute` pattern. Route params and search params are fully typed — TypeScript will catch a typo in `/coins/$coinId` at compile time.

---

## 4. Feature List

### 4.1 Global Stats Bar
- Displayed on all pages (layout-level component)
- Fetches `/api/v3/global` via TanStack Query with `refetchInterval: 60_000`
- Shows: total market cap, 24h market cap change %, BTC dominance %, number of active cryptocurrencies
- Skeleton loading state while data is pending

### 4.2 Markets Page (`/`)
- **Search:** controlled input using `useDeferredValue` — the deferred value is passed to the filter, so keystrokes never block
- **Category filter:** dropdown sourced from `/api/v3/coins/categories/list`, state in Zustand `filtersStore`, transition wrapped in `useTransition` so the table doesn't freeze during category switches
- **Coin table:** fetches `/api/v3/coins/markets` with pagination (25 per page), polls every 30s
  - Columns: Rank, Name/Symbol, Price (USD), 24h %, 7d %, Market Cap, 24h Volume, Watchlist toggle
  - Wrapped in `<Suspense>` with a skeleton fallback
- **Pagination:** page number stored in TanStack Router search params (typed), so URLs are shareable

### 4.3 Coin Detail Page (`/coins/$coinId`)
- **Price chart:** fetches `/api/v3/coins/{id}/market_chart` for selected timeframe
  - Timeframes: 1D, 7D, 30D, 1Y
  - Timeframe selection stored in Zustand `filtersStore` (resets on navigate)
  - Recharts `AreaChart` with gradient fill, custom tooltip
- **Stats grid:** fetches `/api/v3/coins/{id}` — shows ATH, ATL, circulating supply, fully diluted valuation, links
- **Watchlist toggle:** uses `useOptimistic` so the star icon flips instantly before the Zustand store commits

### 4.4 Watchlist Page (`/watchlist`)
- Reads coin IDs from Zustand `watchlistStore` (persisted to localStorage via `persist` middleware)
- Fetches market data for those IDs from `/api/v3/coins/markets?ids=...`
- Same table layout as Markets Page, minus pagination and filters
- Empty state when no coins are saved

### 4.5 Theme Toggle
- Light/dark mode stored in Zustand `themeStore` (persisted)
- Applied via Tailwind's `dark:` variant
- No flash on reload — initial value read synchronously from localStorage before first paint

---

## 5. State Architecture

### Server State (TanStack Query)
Everything that comes from the network lives here. TanStack Query handles caching, background refetch, stale-while-revalidate, and polling. Components never `useEffect` + `fetch` directly.

```
queryKeys.global()                          → /global
queryKeys.markets(page, category, search)   → /coins/markets
queryKeys.coin(id)                          → /coins/{id}
queryKeys.chart(id, days)                   → /coins/{id}/market_chart
queryKeys.categories()                      → /coins/categories/list
```

Query keys are defined as a factory object in `src/shared/lib/query-keys.ts` — this prevents key collisions and enables targeted invalidation.

### Client State (Zustand)
Three stores, each in its own file:

| Store | State | Persistence |
|-------|-------|-------------|
| `watchlistStore` | `coinIds: string[]` | localStorage via `persist` |
| `filtersStore` | `category: string`, `timeframe: Timeframe` | In-memory only |
| `themeStore` | `theme: 'light' \| 'dark'` | localStorage via `persist` |

---

## 6. Feature-Based Folder Structure

```
src/
  features/
    markets/
      components/
        CoinTable.tsx
        CoinRow.tsx
        CategoryFilter.tsx
        SearchInput.tsx
        Pagination.tsx
      hooks/
        useMarkets.ts       ← wraps TanStack Query for /coins/markets
        useCategories.ts
      types.ts              ← Zod schemas + inferred TS types
    coin-detail/
      components/
        PriceChart.tsx
        StatsGrid.tsx
        TimeframeSelector.tsx
      hooks/
        useCoinDetail.ts
        useCoinChart.ts
      types.ts
    watchlist/
      components/
        WatchlistTable.tsx
        WatchlistToggle.tsx
      hooks/
        useWatchlist.ts
      store.ts              ← Zustand watchlistStore
  shared/
    components/
      GlobalStatsBar.tsx
      ThemeToggle.tsx
      Skeleton.tsx
      ErrorBoundary.tsx
      Layout.tsx
    lib/
      api.ts                ← typed fetch wrapper + base URL
      query-keys.ts         ← query key factory
      schemas.ts            ← shared Zod schemas
    stores/
      filtersStore.ts
      themeStore.ts
  routes/
    __root.tsx              ← TanStack Router root layout
    index.tsx               ← Markets page
    coins.$coinId.tsx       ← Coin detail page
    watchlist.tsx           ← Watchlist page
  main.tsx
```

---

## 7. React 19 Concurrent Features — Usage Map

| Hook/Feature | Where used | Why |
|-------------|-----------|-----|
| `use()` | Inside Suspense-wrapped components to unwrap query promises | Cleaner than `isLoading` checks throughout JSX |
| `useOptimistic` | `WatchlistToggle` | Star icon flips instantly, feels snappy |
| `useTransition` | `CategoryFilter` onChange | Category switch is non-blocking — table re-renders don't freeze input |
| `useDeferredValue` | `SearchInput` → passed to `useMarkets` | Search filters table without blocking keystrokes |
| `<Suspense>` | Around every data-dependent subtree | Declarative loading states, no manual `isLoading` flags |
| Error Boundaries | Wrapping each Suspense | Graceful error UI per section, not full-page crashes |

---

## 8. API Client Design

```typescript
// src/shared/lib/api.ts
// Single typed fetch wrapper — all requests go through here.
// Throws on non-2xx so TanStack Query's error handling kicks in.
// Zod parses the response so bad API shapes surface immediately.
```

Base URL: `https://api.coingecko.com/api/v3`

Rate limit: CoinGecko free tier allows ~30 calls/min. Polling intervals (30s markets, 60s global) stay well within this. TanStack Query's `staleTime` prevents redundant fetches when navigating between pages.

---

## 9. Comments Strategy

Every file will include comments at two levels:
1. **File-level:** what this file is responsible for and why it exists separately
2. **Decision-level:** `// WHY:` comments on non-obvious choices AND on patterns that are obvious to an expert but worth explaining for study purposes (e.g., why `queryKey` arrays matter, why `staleTime` is set to X, why `useTransition` here vs `useCallback`)

---

## 10. Testing Plan

- **Unit:** custom hooks tested with `renderHook` + MSW for network mocking
- **Component:** key interactive components (CoinTable, WatchlistToggle, CategoryFilter) with React Testing Library
- **Types:** TypeScript strict mode + Zod parse at runtime catches API drift

---

## 11. Out of Scope

- Authentication
- Real-time WebSocket feeds (polling is sufficient and simpler)
- Portfolio tracking with P&L (would require auth + persistence)
- SSR / Next.js (unnecessary for a public-data dashboard)
