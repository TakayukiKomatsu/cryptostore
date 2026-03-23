// WHY: Centralizing query keys as a factory object has three benefits:
// 1. No key collisions (they're all defined in one place)
// 2. TypeScript ensures you pass the right arguments
// 3. You can invalidate related queries with queryClient.invalidateQueries()

// WHY: currency is included in every market/coin key. When the user switches
// from USD to EUR, TanStack Query treats it as a completely different query —
// it fetches fresh EUR data instead of reusing stale USD data.
export const queryKeys = {
  global: () => ['global'] as const,

  markets: (params: {
    page: number
    category?: string | null
    search?: string
    currency: string
  }) => ['markets', params] as const,

  coin: (id: string, currency: string) => ['coin', id, currency] as const,

  chart: (id: string, days: number, currency: string) => ['chart', id, days, currency] as const,

  categories: () => ['categories'] as const,

  watchlistMarkets: (ids: string[], currency: string) =>
    // WHY: Sort IDs so the key is stable regardless of insertion order.
    ['watchlistMarkets', ids.slice().sort().join(','), currency] as const,
}
