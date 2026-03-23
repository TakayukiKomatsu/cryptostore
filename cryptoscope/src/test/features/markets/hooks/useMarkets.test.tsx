// WHY: We test hooks in isolation using renderHook + a QueryClientProvider wrapper.
// The test verifies that the hook fetches data correctly and returns it in the
// expected shape — not the UI that displays it.

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { useMarkets } from '@/features/markets/hooks/useMarkets'
import { server } from '@/test/mocks/server'

// WHY: We create a fresh QueryClient per test so cache from one test doesn't
// affect another. A shared QueryClient would cause test pollution.
function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }
}

const mockCoin = {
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
}

describe('useMarkets', () => {
  it('returns market data from the API', async () => {
    server.use(
      http.get('http://localhost/coingecko/api/v3/coins/markets', () =>
        HttpResponse.json([mockCoin]),
      ),
    )

    const { result } = renderHook(() => useMarkets({ page: 1, category: null, search: '' }), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(result.current.data[0]?.name).toBe('Bitcoin')
  })

  it('includes category in the query params when set', async () => {
    let capturedUrl = ''
    server.use(
      http.get('http://localhost/coingecko/api/v3/coins/markets', ({ request }) => {
        capturedUrl = request.url
        return HttpResponse.json([mockCoin])
      }),
    )

    const { result } = renderHook(() => useMarkets({ page: 1, category: 'defi', search: '' }), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(capturedUrl).toContain('category=defi')
  })
})
