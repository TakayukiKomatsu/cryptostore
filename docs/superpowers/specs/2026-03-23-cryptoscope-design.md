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
| Charts | Recharts v3 | React-native SVG charts, composable, latest stable |
| Styles | Tailwind CSS v4 + shadcn/ui | Utility-first CSS + accessible unstyled primitives |
| Validation | Zod | Runtime schema validation of API responses at the network boundary |
| Lint/Format | Biome | Single Rust tool replacing ESLint + Prettier |
| Testing | Vitest + React Testing Library | Co-located with Vite, fast feedback |

---

## 3. Routes

```
/                → MarketsPage
/coins/$coinId   → CoinDetailPage  (search param: ?timeframe=7)
/watchlist       → WatchlistPage
```

All routes use TanStack Router's `createFileRoute` pattern. Route params and search params are fully typed — TypeScript will catch a typo in `/coins/$coinId` at compile time.

The coin detail timeframe (1D / 7D / 30D / 1Y) is stored as a **typed TanStack Router search param** (`?timeframe=7`), not in Zustand. This makes the URL shareable and bookmarkable — a user can share a link to a specific coin's 30-day chart and the recipient sees the same view.

---

## 4. Feature List

### 4.1 Global Stats Bar
- Displayed on all pages (layout-level component)
- Fetches `/api/v3/global` via TanStack Query with `refetchInterval: 60_000`, `staleTime: 55_000`
- Shows: total market cap, 24h market cap change %, BTC dominance %, number of active cryptocurrencies
- Skeleton loading state while data is pending

### 4.2 Markets Page (`/`)
- **Search:** controlled input using `useDeferredValue` — the deferred value is passed to the filter, so keystrokes never block the UI thread
- **Category filter:** dropdown sourced from `/api/v3/coins/categories/list`, selected value in Zustand `filtersStore`, transition wrapped in `useTransition` so the table doesn't freeze during category switches
- **Coin table:** fetches `/api/v3/coins/markets` with pagination (25 per page), `refetchInterval: 30_000`, `staleTime: 25_000`
  - Columns: Rank, Name/Symbol, Price (USD), 24h %, 7d %, Market Cap, 24h Volume, Watchlist toggle
  - Wrapped in `<Suspense>` with a skeleton fallback
- **Pagination:** page number stored in TanStack Router search params (typed), so URLs are shareable

### 4.3 Coin Detail Page (`/coins/$coinId?timeframe=7`)
- **Price chart:** fetches `/api/v3/coins/{id}/market_chart` for selected timeframe
  - Timeframes: 1D (days=1), 7D (days=7), 30D (days=30), 1Y (days=365)
  - Timeframe stored as typed TanStack Router search param — survives refresh and is shareable
  - `staleTime: 25_000`, no background polling (chart data is not real-time critical)
  - Recharts `AreaChart` with gradient fill, custom tooltip
- **Stats grid:** fetches `/api/v3/coins/{id}` — shows ATH, ATL, circulating supply, fully diluted valuation, links
  - `staleTime: 55_000`, `refetchInterval: 60_000`
- **Watchlist toggle:** reads and writes directly from Zustand `watchlistStore` — the operation is synchronous and local (no server write), so a direct store update is correct. No `useOptimistic` needed; the icon reflects store state immediately.

### 4.4 Watchlist Page (`/watchlist`)
- Reads coin IDs from Zustand `watchlistStore` (persisted to localStorage via `persist` middleware)
- Fetches market data for those IDs from `/api/v3/coins/markets?ids=...`
  - `staleTime: 25_000`, `refetchInterval: 30_000`
  - If the query fails for some IDs, the error boundary shows a retry button for the whole table (partial failures are not worth the complexity of per-coin error handling at this scope)
- Same table layout as Markets Page, minus pagination and filters
- Empty state when no coins are saved

### 4.5 Theme Toggle
- Light/dark mode stored in Zustand `themeStore` (persisted to localStorage)
- Applied via Tailwind's `dark:` variant by toggling a `class="dark"` on `<html>`
- **Flash prevention:** `index.html` includes an inline `<script>` (before any JS bundle loads) that reads `localStorage.getItem('theme')` and applies the `dark` class synchronously. This runs before React mounts, preventing the light→dark flash on reload. This is the only reliable mechanism in a Vite SPA — pure Zustand hydration happens too late.

---

## 5. State Architecture

### Server State (TanStack Query)
Everything that comes from the network lives in TanStack Query. Components use `useSuspenseQuery` (not raw `useQuery`) to opt into Suspense-based loading — this means components only render when data is ready, and the `<Suspense>` boundary above them shows the fallback. There are no manual `isLoading` checks in JSX.

`staleTime` is set on every query to prevent unnecessary refetches on navigation. Values are set slightly below the `refetchInterval` to ensure fresh data is fetched when the interval fires, but cached data is served on component mounts within the window.

```
queryKeys.global()                          → /global              staleTime: 55s  refetchInterval: 60s
queryKeys.markets(page, category, search)   → /coins/markets       staleTime: 25s  refetchInterval: 30s
queryKeys.coin(id)                          → /coins/{id}          staleTime: 55s  refetchInterval: 60s
queryKeys.chart(id, days)                   → /coins/{id}/market_chart  staleTime: 25s  no polling
queryKeys.categories()                      → /coins/categories    staleTime: 1h   no polling
```

Query keys are defined as a factory object in `src/shared/lib/query-keys.ts` — this prevents key collisions and enables targeted invalidation.

**CoinGecko rate limit handling:** The free tier allows ~30 calls/min and notably returns some errors as HTTP 200 responses with a JSON body of `{ "status": { "error_code": 429, ... } }`. The API wrapper checks for this pattern after Zod parsing and throws a typed `RateLimitError`, so TanStack Query's error handling catches it correctly. The `staleTime` values above ensure the app makes at most ~4 background calls/min at steady state (global + markets + coin + chart), well within the limit.

### Client State (Zustand)
Three stores, each in its own file under `src/shared/stores/`:

| Store | State | Persistence |
|-------|-------|-------------|
| `watchlistStore` | `coinIds: string[]`, `toggle(id)`, `has(id)` | localStorage via `persist` |
| `filtersStore` | `category: string \| null`, `setCategory(c)` | In-memory only |
| `themeStore` | `theme: 'light' \| 'dark'`, `toggle()` | localStorage via `persist` |

`watchlistStore` lives in `shared/stores/` (not `features/watchlist/`) because it is consumed by both `features/markets/` (toggle column in every coin row) and `features/watchlist/` (the watchlist page). Co-locating it in one feature would create a cross-feature import dependency.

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
        useMarkets.ts         ← wraps useSuspenseQuery for /coins/markets
        useCategories.ts
      types.ts                ← Zod schemas + inferred TS types for this feature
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
        WatchlistTable.tsx    ← reuses CoinRow, drives data from watchlistStore IDs
      hooks/
        useWatchlistMarkets.ts
      types.ts
  shared/
    components/
      GlobalStatsBar.tsx
      ThemeToggle.tsx
      WatchlistToggle.tsx     ← shared: used in Markets CoinRow AND WatchlistTable
      Skeleton.tsx
      ErrorBoundary.tsx       ← generic boundary with retry button + error message
      Layout.tsx
    lib/
      api.ts                  ← typed fetch wrapper, throws RateLimitError on CoinGecko 429 JSON
      query-keys.ts           ← query key factory
      schemas.ts              ← shared Zod schemas
    stores/
      watchlistStore.ts
      filtersStore.ts
      themeStore.ts
  routes/
    __root.tsx                ← TanStack Router root layout (GlobalStatsBar, ThemeToggle)
    index.tsx                 ← Markets page
    coins.$coinId.tsx         ← Coin detail page
    watchlist.tsx             ← Watchlist page
  main.tsx
```

---

## 7. React 19 Concurrent Features — Usage Map

| Hook/Feature | Where used | Why |
|-------------|-----------|-----|
| `useSuspenseQuery` | All data-fetching hooks | Components only render with data; `<Suspense>` handles loading declaratively — no `isLoading` in JSX |
| `useTransition` | `CategoryFilter` onChange | Category switch is non-blocking — the table re-render is deferred so the filter input stays responsive |
| `useDeferredValue` | `SearchInput` → passed to `useMarkets` | Search filters the table without blocking keystrokes — the "deferred" version lags one render behind input, keeping input snappy |
| `<Suspense>` | Around every data-dependent subtree | Declarative loading states, composable with ErrorBoundary |
| Error Boundaries | Wrapping each Suspense | Per-section error UI with a retry button; errors in one section don't crash the whole page |

**Note on `use()` and `useOptimistic`:** `use()` (React 19's promise-unwrapping hook) is not used here because TanStack Query's `useSuspenseQuery` already integrates with Suspense correctly — passing a query result to `use()` would be redundant and incorrect. `useOptimistic` is not used for the watchlist toggle because the operation is purely local/synchronous (Zustand store + localStorage) — there is no async mutation to be optimistic about.

---

## 8. Error Handling Specification

- **ErrorBoundary component:** Generic boundary with a user-facing message ("Something went wrong") and a "Retry" button that calls `reset()` on the boundary. Used to wrap each `<Suspense>` block.
- **RateLimitError:** The API wrapper detects CoinGecko's 200-with-error-body pattern and throws `new RateLimitError()`. TanStack Query catches this and the ErrorBoundary shows "Rate limit reached. Please wait a moment." with a retry button.
- **Network errors:** Standard `fetch` rejections propagate naturally to TanStack Query's error state and the ErrorBoundary.
- **Zod parse failures:** If an API response doesn't match the schema (CoinGecko changed shape), a `ZodError` propagates to TanStack Query's error state. The ErrorBoundary shows a generic error — this is a developer-facing failure, not a user error.
- **Watchlist partial failure:** If `/coins/markets?ids=...` fails on the Watchlist page, the entire table shows the ErrorBoundary with retry. Per-coin error handling is out of scope.

---

## 9. Comments Strategy

Every file will include comments at two levels:
1. **File-level:** what this file is responsible for and why it exists separately
2. **Decision-level:** `// WHY:` comments on all choices — including patterns that are obvious to an expert but worth explaining for study purposes (e.g., why `queryKey` arrays matter, why `staleTime` is set just below `refetchInterval`, why `useSuspenseQuery` vs `useQuery`, why the store is in `shared/` not `features/`)

---

## 10. Testing Plan

- **Unit:** custom hooks tested with `renderHook` + MSW v2 for network mocking
- **Component:** key interactive components (CoinTable, WatchlistToggle, CategoryFilter) with React Testing Library
- **Types:** TypeScript strict mode + Zod parse at runtime catches API drift at the boundary

---

## 11. Out of Scope

- Authentication
- Real-time WebSocket feeds (polling is sufficient and simpler)
- Portfolio tracking with P&L (would require auth + persistence)
- SSR / Next.js (unnecessary for a public-data dashboard)
- Per-coin error handling on Watchlist page
