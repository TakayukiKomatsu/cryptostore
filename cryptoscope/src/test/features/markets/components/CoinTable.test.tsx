import { describe, expect, it } from 'vitest'
import { act } from 'react'
import { render, screen } from '@testing-library/react'
import {
  createRouter,
  RouterProvider,
  createMemoryHistory,
  createRootRoute,
  createRoute,
} from '@tanstack/react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { http, HttpResponse } from 'msw'
import { server } from '@/test/mocks/server'
import { CoinTable } from '@/features/markets/components/CoinTable'

// WHY: CoinTable renders CoinRow which uses TanStack Router's <Link>.
// <Link> requires a RouterProvider — without one it throws.
// We create a minimal in-memory router just to satisfy the context requirement.
function renderCoinTable(props: { page: number; category: null | string; search: string }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })

  const rootRoute = createRootRoute({
    component: () => (
      <QueryClientProvider client={qc}>
        <CoinTable {...props} />
      </QueryClientProvider>
    ),
  })
  // WHY: We must declare both the root route AND the coin detail route because
  // CoinRow renders <Link to="/coins/$coinId"> — TanStack Router validates
  // that the target route exists at link-render time.
  const coinRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/coins/$coinId',
    component: () => null,
  })
  const router = createRouter({
    routeTree: rootRoute.addChildren([coinRoute]),
    history: createMemoryHistory(),
  })

  let result: ReturnType<typeof render> | undefined
  act(() => {
    result = render(<RouterProvider router={router} />)
    void router.load()
  })
  return result!
}

const mockCoins = [
  {
    id: 'bitcoin',
    symbol: 'btc',
    name: 'Bitcoin',
    image: 'https://example.com/btc.png',
    current_price: 65000,
    market_cap: 1_200_000_000_000,
    market_cap_rank: 1,
    total_volume: 30_000_000_000,
    price_change_percentage_24h: 2.5,
    price_change_percentage_7d_in_currency: 5.1,
    sparkline_in_7d: null,
  },
]

describe('CoinTable', () => {
  it('renders a row for each coin after loading', async () => {
    server.use(
      http.get('https://api.coingecko.com/api/v3/coins/markets', () =>
        HttpResponse.json(mockCoins),
      ),
    )

    renderCoinTable({ page: 1, category: null, search: '' })
    // WHY: findByText is async — it waits for the Suspense boundary to resolve.
    expect(await screen.findByText('Bitcoin')).toBeInTheDocument()
  })

  it('shows empty state when search has no matches', async () => {
    server.use(
      http.get('https://api.coingecko.com/api/v3/coins/markets', () =>
        HttpResponse.json(mockCoins),
      ),
    )

    renderCoinTable({ page: 1, category: null, search: 'zzznomatch' })
    expect(await screen.findByText(/no coins match/i)).toBeInTheDocument()
  })
})
