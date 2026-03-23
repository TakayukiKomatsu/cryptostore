// src/features/coin-detail/hooks/useCoinDetail.ts
// WHY: Same "thin waist" pattern as useMarkets — the hook owns the fetch,
// query key, staleTime, and Zod parsing. Components just call this and
// get fully typed data with no awareness of the network layer.
import { useSuspenseQuery } from '@tanstack/react-query'
import { apiFetch } from '@/shared/lib/api'
import { queryKeys } from '@/shared/lib/query-keys'
import { useUserStore } from '@/shared/stores/userStore'
import { type CoinDetail, CoinDetailSchema } from '../types'

export function useCoinDetail(id: string) {
  // WHY: Reading baseCurrency inside the hook keeps components unaware of the
  // store. When the user changes currency, the query key changes and this
  // hook re-fetches the coin's data in the new currency automatically.
  const baseCurrency = useUserStore((s) => s.baseCurrency)

  return useSuspenseQuery({
    queryKey: queryKeys.coin(id, baseCurrency),
    queryFn: async (): Promise<CoinDetail> => {
      // WHY: localization=false removes the large localized description object
      // (saves ~50 KB per request). tickers/community/developer data similarly
      // trimmed — we don't display them, so no point fetching them.
      const raw = await apiFetch(
        `/coins/${id}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false`,
      )
      return CoinDetailSchema.parse(raw)
    },
    staleTime: 55_000,
    // WHY: refetchInterval polls every 60s so the price stays current
    // while the user is on the detail page.
    refetchInterval: 60_000,
  })
}
