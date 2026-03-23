// src/features/watchlist/components/WatchlistTable.tsx
// WHY: WatchlistTable reuses CoinRow from features/markets — the table
// layout is identical. Feature isolation doesn't mean avoiding shared
// UI components; it means avoiding shared STATE and LOGIC across features.
// Components are fine to share when they're purely presentational.

import { CoinRow } from '@/features/markets/components/CoinRow'
import { useWatchlistMarkets } from '../hooks/useWatchlistMarkets'

export function WatchlistTable() {
  const { data } = useWatchlistMarkets()

  return (
    <div className="rounded-xl border border-border/50 bg-card">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border/50 text-xs font-medium uppercase text-muted-foreground">
            <th className="px-4 py-3">#</th>
            <th className="px-4 py-3">Coin</th>
            <th className="px-4 py-3 text-right">Price</th>
            <th className="px-4 py-3 text-right">24h %</th>
            <th className="px-4 py-3 text-right">7d %</th>
            <th className="px-4 py-3 text-right">Market Cap</th>
            <th className="px-4 py-3 text-right">Volume (24h)</th>
            <th className="px-4 py-3 text-center">Watch</th>
          </tr>
        </thead>
        <tbody>
          {data.map((coin) => (
            // WHY: CoinRow is purely presentational — receives a CoinMarket object
            // and renders a table row. It works identically here and in CoinTable.
            <CoinRow key={coin.id} coin={coin} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
