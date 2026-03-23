// src/features/coin-detail/components/StatsGrid.tsx
// WHY: Purely presentational — receives CoinDetail as prop and renders a
// responsive grid of stat cards. No data fetching here; the parent route owns that.
import type { CoinDetail } from '../types'

interface Props {
  coin: CoinDetail
}

// WHY: Extracted helper so formatting logic lives in one place.
// Compact notation (1.2T, 45.6B) keeps wide numbers readable in small cards.
function formatUsd(value: number | null | undefined): string {
  if (value == null) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(value)
}

function formatSupply(value: number | null | undefined): string {
  if (value == null) return '—'
  return new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(value)
}

function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

// WHY: Each card is a small, self-contained unit so it's easy to add/remove
// stats without touching layout logic. Label + value pattern is consistent.
interface StatCardProps {
  label: string
  value: string
  sub?: string
}

function StatCard({ label, value, sub }: StatCardProps) {
  return (
    // WHY: rounded-xl border bg-card matches CoinTable and other card surfaces
    // for visual consistency across the app.
    <div className='rounded-xl border border-border/50 bg-card p-4'>
      <p className='mb-1 text-xs text-muted-foreground'>{label}</p>
      <p className='font-mono text-sm font-semibold'>{value}</p>
      {/* WHY: sub shows a secondary piece of info (e.g. ATH date) without
          needing a separate card, keeping the grid compact. */}
      {sub && <p className='mt-0.5 text-[11px] text-muted-foreground'>{sub}</p>}
    </div>
  )
}

export function StatsGrid({ coin }: Props) {
  const md = coin.market_data

  return (
    // WHY: 2-col on mobile → 3-col on md → 4-col on lg so the grid
    // always feels appropriately dense for the viewport size.
    <div className='grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4'>
      <StatCard
        label='Market Cap'
        value={formatUsd(md.market_cap.usd)}
      />
      <StatCard
        label='24h Volume'
        value={formatUsd(md.total_volume.usd)}
      />
      <StatCard
        label='Fully Diluted Val.'
        value={formatUsd(md.fully_diluted_valuation.usd)}
      />
      <StatCard
        label='All-Time High'
        value={formatUsd(md.ath.usd)}
        // WHY: ATH date as sub-label gives context for how recent/old the ATH is.
        sub={formatDate(md.ath_date.usd)}
      />
      <StatCard
        label='All-Time Low'
        value={formatUsd(md.atl.usd)}
        sub={formatDate(md.atl_date.usd)}
      />
      <StatCard
        label='Circulating Supply'
        value={formatSupply(md.circulating_supply)}
      />
      <StatCard
        label='Total Supply'
        // WHY: total_supply can be null for coins with no hard cap (e.g. Ethereum),
        // so formatSupply returns '—' in that case.
        value={formatSupply(md.total_supply)}
      />
    </div>
  )
}
