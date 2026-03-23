// src/features/coin-detail/components/StatsGrid.tsx
// WHY: Purely presentational — receives CoinDetail as prop and renders a
// responsive grid of stat cards. No data fetching here; the parent route owns that.
import { formatCompact } from '@/shared/lib/formatters'
import { useUserStore } from '@/shared/stores/userStore'
import type { CoinDetail } from '../types'

interface Props {
  coin: CoinDetail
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

interface StatCardProps {
  label: string
  value: string
  sub?: string
}

function StatCard({ label, value, sub }: StatCardProps) {
  return (
    <div className="rounded-xl border border-border/50 bg-card p-4">
      <p className="mb-1 text-xs text-muted-foreground">{label}</p>
      <p className="font-mono text-sm font-semibold">{value}</p>
      {sub && <p className="mt-0.5 text-[11px] text-muted-foreground">{sub}</p>}
    </div>
  )
}

export function StatsGrid({ coin }: Props) {
  // WHY: Reading baseCurrency from the store here means StatsGrid always shows
  // values in the user's selected currency without any prop drilling from the route.
  const baseCurrency = useUserStore((s) => s.baseCurrency)
  const md = coin.market_data

  // WHY: Access all currency maps with the dynamic baseCurrency key.
  // CoinGecko returns values for all supported currencies in the same response,
  // so md.current_price['eur'] is always present when the user wants EUR.
  const c = baseCurrency

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
      <StatCard label="Market Cap" value={formatCompact(md.market_cap[c], baseCurrency)} />
      <StatCard label="24h Volume" value={formatCompact(md.total_volume[c], baseCurrency)} />
      <StatCard
        label="Fully Diluted Val."
        value={formatCompact(md.fully_diluted_valuation[c], baseCurrency)}
      />
      <StatCard
        label="All-Time High"
        value={formatCompact(md.ath[c], baseCurrency)}
        // WHY: ATH date as sub-label gives context for how recent/old the ATH is.
        sub={formatDate(md.ath_date[c])}
      />
      <StatCard
        label="All-Time Low"
        value={formatCompact(md.atl[c], baseCurrency)}
        sub={formatDate(md.atl_date[c])}
      />
      <StatCard label="Circulating Supply" value={formatSupply(md.circulating_supply)} />
      <StatCard
        label="Total Supply"
        // WHY: total_supply can be null for coins with no hard cap (e.g. Ethereum).
        value={formatSupply(md.total_supply)}
      />
    </div>
  )
}
