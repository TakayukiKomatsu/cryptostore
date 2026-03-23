// src/features/markets/hooks/useCategories.ts
// WHY: Categories are near-static data — they rarely change. We give them
// a 1-hour staleTime and no polling. This query runs once and stays cached.
import { useSuspenseQuery } from '@tanstack/react-query'
import { apiFetch } from '@/shared/lib/api'
import { queryKeys } from '@/shared/lib/query-keys'
import { CategoriesResponseSchema, type Category } from '../types'

export function useCategories() {
  return useSuspenseQuery({
    queryKey: queryKeys.categories(),
    queryFn: async (): Promise<Category[]> => {
      const raw = await apiFetch('/coins/categories/list')
      return CategoriesResponseSchema.parse(raw)
    },
    // WHY: 1 hour staleTime — category list changes infrequently.
    // No refetchInterval — no need to poll for this.
    staleTime: 60 * 60 * 1000,
  })
}
