import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import { HttpResponse, http } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { useCoinDetail } from '@/features/coin-detail/hooks/useCoinDetail'
import { server } from '@/test/mocks/server'

function createWrapper() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={qc}>{children}</QueryClientProvider>
  )
}

const mockDetail = {
  id: 'bitcoin',
  name: 'Bitcoin',
  symbol: 'btc',
  image: { large: 'https://example.com/btc.png' },
  description: { en: 'Bitcoin is a cryptocurrency.' },
  links: { homepage: ['https://bitcoin.org'] },
  market_data: {
    current_price: { usd: 65000 },
    market_cap: { usd: 1_200_000_000_000 },
    total_volume: { usd: 30_000_000_000 },
    price_change_percentage_24h: 2.5,
    ath: { usd: 69000 },
    ath_date: { usd: '2021-11-10T00:00:00.000Z' },
    atl: { usd: 67.81 },
    atl_date: { usd: '2013-07-06T00:00:00.000Z' },
    circulating_supply: 19_000_000,
    total_supply: 21_000_000,
    fully_diluted_valuation: { usd: 1_365_000_000_000 },
  },
}

describe('useCoinDetail', () => {
  it('returns parsed coin data', async () => {
    server.use(
      http.get('http://localhost/coingecko/api/v3/coins/bitcoin', () =>
        HttpResponse.json(mockDetail),
      ),
    )

    const { result } = renderHook(() => useCoinDetail('bitcoin'), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.data).toBeDefined())
    expect(result.current.data.name).toBe('Bitcoin')
    expect(result.current.data.market_data.current_price.usd).toBe(65000)
  })
})
