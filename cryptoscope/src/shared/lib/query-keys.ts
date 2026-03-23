// WHY: Centralizing query keys as a factory object has three benefits:
// 1. No key collisions (they're all defined in one place)
// 2. TypeScript ensures you pass the right arguments
// 3. You can invalidate related queries with: queryClient.invalidateQueries({ queryKey: queryKeys.markets._def })

export const queryKeys = {
  // WHY: global() is a function (not a constant array) so the factory pattern
  // is consistent even for parameterless queries. It also makes future
  // extensions (e.g., adding a currency param) non-breaking.
  global: () => ['global'] as const,

  markets: (params: { page: number; category?: string | null; search?: string }) =>
    ['markets', params] as const,

  coin: (id: string) => ['coin', id] as const,

  chart: (id: string, days: number) => ['chart', id, days] as const,

  categories: () => ['categories'] as const,

  watchlistMarkets: (ids: string[]) => ['watchlistMarkets', ids.sort().join(',')] as const,
  // WHY: We sort IDs before joining to ensure the key is stable regardless
  // of the order IDs appear in the watchlist store. Without this, the same
  // set of watched coins could produce different cache entries.
}
