// src/routes/index.tsx
// WHY: createFileRoute('/') registers this component as the root route (/).
// TanStack Router's Vite plugin detects this file automatically and includes
// it in the generated routeTree.gen.ts.

import { createFileRoute } from '@tanstack/react-router'
import { Suspense, useState } from 'react'
import { z } from 'zod'
import { CategoryFilter } from '@/features/markets/components/CategoryFilter'
import { CoinTable } from '@/features/markets/components/CoinTable'
import { Pagination } from '@/features/markets/components/Pagination'
import { SearchInput } from '@/features/markets/components/SearchInput'
import { useCategories } from '@/features/markets/hooks/useCategories'
import { ErrorBoundary } from '@/shared/components/ErrorBoundary'
import { Skeleton } from '@/shared/components/Skeleton'
import { useFiltersStore } from '@/shared/stores/filtersStore'

// WHY: validateSearch uses Zod to type and validate URL search params.
// If `?page=abc` appears in the URL, TanStack Router coerces/rejects it here
// rather than passing a broken value to the page component.
const searchSchema = z.object({
  // WHY: .catch(1) ensures page defaults to 1 if the param is missing or invalid.
  page: z.number().int().positive().catch(1),
})

export const Route = createFileRoute('/')({
  validateSearch: searchSchema,
  component: MarketsPage,
})

// WHY: Inner wrapper to use the categories hook inside Suspense.
// We can't call useSuspenseQuery at the MarketsPage level because the
// Suspense boundary must be ABOVE the component that suspends.
function CategoryFilterWrapper() {
  const { data: categories } = useCategories()
  return <CategoryFilter categories={categories} />
}

function MarketsPage() {
  // WHY: useSearch reads typed search params from the current URL.
  // `page` is always a valid positive integer thanks to validateSearch above.
  const { page } = Route.useSearch()
  const category = useFiltersStore((s) => s.category)

  // WHY: search is local React state (useState) not URL state because we don't
  // want every keystroke to create a browser history entry or pollute the URL.
  // Only pagination (which the user navigates to deliberately) goes in the URL.
  const [search, setSearch] = useState('')

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Markets</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">Live prices and market data</p>
      </div>

      {/* Search + filter toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput value={search} onChange={setSearch} className="flex-1" />
        {/* WHY: CategoryFilter is wrapped in its own Suspense because it needs
            to fetch the categories list. If categories are loading, the filter
            shows a skeleton — but the table and search still work. */}
        <ErrorBoundary>
          <Suspense fallback={<Skeleton className="h-9 w-48" />}>
            <CategoryFilterWrapper />
          </Suspense>
        </ErrorBoundary>
      </div>

      {/* Coin table — has its own internal Suspense+ErrorBoundary */}
      <CoinTable page={page} category={category} search={search} />

      {/* Pagination — below the table */}
      <Pagination currentPage={page} />
    </div>
  )
}
