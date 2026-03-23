// src/features/markets/components/CoinRow.tsx
// WHY: CoinRow is a pure presentational component — it receives a CoinMarket
// object and renders one table row. No fetching, no state. This makes it
// trivially testable and easy to reuse (WatchlistTable uses this pattern).
import { Link } from '@tanstack/react-router'
import { TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import { WatchlistToggle } from '@/shared/components/WatchlistToggle'
import { formatCompact, formatPrice } from '@/shared/lib/formatters'
import { useUserStore } from '@/shared/stores/userStore'
import type { CoinMarket } from '../types'

interface Props {
  coin: CoinMarket
}

function PctChange({ value }: { value: number | null }) {
  if (value === null) return <span className="text-muted-foreground">—</span>
  const isPositive = value >= 0
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 font-mono text-xs',
        isPositive ? 'text-emerald-500' : 'text-red-500',
      )}
    >
      {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
      {isPositive ? '+' : ''}
      {value.toFixed(2)}%
    </span>
  )
}

export function CoinRow({ coin }: Props) {
  // WHY: Reading baseCurrency in the row component (not passed as a prop)
  // keeps the API surface of CoinRow minimal. Any parent that renders CoinRow
  // doesn't need to know about currency — the row handles its own formatting.
  const baseCurrency = useUserStore((s) => s.baseCurrency)

  return (
    <tr className="group border-b border-border/50 transition-colors hover:bg-muted/40">
      <td className="w-10 px-4 py-3 text-xs text-muted-foreground">
        {coin.market_cap_rank ?? '—'}
      </td>
      <td className="px-4 py-3">
        <Link to="/coins/$coinId" params={{ coinId: coin.id }} className="flex items-center gap-3">
          <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full ring-1 ring-border/50">
            <img
              src={coin.image}
              alt={`${coin.name} logo`}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          </div>
          <div>
            <div className="font-medium leading-tight transition-colors group-hover:text-violet-400">
              {coin.name}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              {coin.symbol}
            </div>
          </div>
        </Link>
      </td>
      <td className="px-4 py-3 text-right font-mono text-sm font-medium">
        {formatPrice(coin.current_price, baseCurrency)}
      </td>
      <td className="px-4 py-3 text-right">
        <PctChange value={coin.price_change_percentage_24h} />
      </td>
      <td className="px-4 py-3 text-right">
        <PctChange value={coin.price_change_percentage_7d_in_currency} />
      </td>
      <td className="px-4 py-3 text-right font-mono text-sm text-muted-foreground">
        {formatCompact(coin.market_cap, baseCurrency)}
      </td>
      <td className="px-4 py-3 text-right font-mono text-sm text-muted-foreground">
        {formatCompact(coin.total_volume, baseCurrency)}
      </td>
      <td className="px-4 py-3 text-center">
        <WatchlistToggle coinId={coin.id} />
      </td>
    </tr>
  )
}
