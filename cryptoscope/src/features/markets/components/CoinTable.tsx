// src/features/markets/components/CoinTable.tsx
// WHY: CoinTable owns the Suspense+ErrorBoundary wrapper for the table area.
// Putting Suspense inside CoinTable (not in the page) means the table skeleton
// shows in the correct location — only the table area shows a skeleton,
// not the search input or filter controls above it.
import { Suspense, useDeferredValue } from 'react'
import { ErrorBoundary } from '@/shared/components/ErrorBoundary'
import { TableSkeleton } from '@/shared/components/Skeleton'
import { useMarkets } from '../hooks/useMarkets'
import { CoinRow } from './CoinRow'

interface Props {
  page: number
  category: string | null
  search: string
}

// WHY: The inner component contains the data fetching. It's wrapped in Suspense
// in the outer component. This split is necessary because you can't put a
// Suspense boundary inside the same component that suspends.
function CoinTableInner({ page, category, search }: Props) {
  // WHY: useDeferredValue here so the table renders with the previous results
  // while the new query is loading (instead of showing a skeleton on every keystroke).
  // The user sees "stale" results briefly — much better UX than constant loading states.
  const deferredSearch = useDeferredValue(search)
  const { data } = useMarkets({ page, category, search: deferredSearch })

  // WHY: Client-side search filter — CoinGecko /coins/markets doesn't support
  // a search param, so we filter the already-fetched data.
  const filtered = deferredSearch
    ? data.filter(
        (c) =>
          c.name.toLowerCase().includes(deferredSearch.toLowerCase()) ||
          c.symbol.toLowerCase().includes(deferredSearch.toLowerCase()),
      )
    : data

  if (filtered.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-16 text-center">
        <p className="text-sm text-muted-foreground">No coins match your search.</p>
        <p className="text-xs text-muted-foreground/60">Try a different name or symbol.</p>
      </div>
    )
  }

  return (
    <table className="w-full text-left">
      <thead>
        <tr className="border-b border-border/50">
          <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">
            #
          </th>
          <th className="px-4 py-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">
            Coin
          </th>
          <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">
            Price
          </th>
          <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">
            24h
          </th>
          <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">
            7d
          </th>
          <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">
            Market Cap
          </th>
          <th className="px-4 py-3 text-right text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">
            Volume
          </th>
          <th className="px-4 py-3 text-center text-[11px] font-medium uppercase tracking-wider text-muted-foreground/70">
            ★
          </th>
        </tr>
      </thead>
      <tbody>
        {filtered.map((coin) => (
          <CoinRow key={coin.id} coin={coin} />
        ))}
      </tbody>
    </table>
  )
}

export function CoinTable(props: Props) {
  return (
    <div className="overflow-hidden rounded-xl border border-border/50 bg-card">
      <ErrorBoundary>
        <Suspense
          fallback={
            <div className="p-4">
              <TableSkeleton rows={25} />
            </div>
          }
        >
          <CoinTableInner {...props} />
        </Suspense>
      </ErrorBoundary>
    </div>
  )
}
