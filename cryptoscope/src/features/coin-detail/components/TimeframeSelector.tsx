// src/features/coin-detail/components/TimeframeSelector.tsx
// WHY: Timeframe is stored as a URL search param — not component state.
// This makes the selected timeframe bookmarkable: sharing /coins/bitcoin?timeframe=30
// shows the 30-day chart to whoever opens the link.
import { useNavigate, useSearch } from '@tanstack/react-router'
import { cn } from '@/lib/utils'
import { TIMEFRAMES, type Timeframe } from '../types'

export function TimeframeSelector() {
  const navigate = useNavigate({ from: '/coins/$coinId' })
  // WHY: 'from' enables full TypeScript inference of the search schema for this
  // specific route, so timeframe is correctly typed as Timeframe (not unknown).
  const { timeframe } = useSearch({ from: '/coins/$coinId' })

  function select(days: Timeframe) {
    navigate({
      search: (prev) => ({ ...prev, timeframe: days }),
      // WHY: replace: true so the browser back button skips over timeframe changes
      // and takes the user back to the Markets page, not through 1D→7D→30D history.
      replace: true,
    })
  }

  return (
    // WHY: <fieldset> is the semantic HTML element for grouping related form controls.
    // Biome's useSemanticElements rule flags role="group" on <div> in favor of <fieldset>.
    // We reset fieldset's browser defaults (border/padding/min-inline-size) via CSS classes.
    <fieldset
      className="flex items-center rounded-lg border border-border/50 bg-muted/30 p-0.5 [&]:m-0 [&]:min-w-0 [&]:border-border/50"
      aria-label="Select chart timeframe"
    >
      {TIMEFRAMES.map(({ label, days }) => (
        <button
          key={days}
          type="button"
          onClick={() => select(days)}
          aria-pressed={timeframe === days}
          className={cn(
            'rounded-md px-3 py-1 text-xs font-medium transition-all',
            // WHY: Active state uses violet background to match the app's accent
            // color (gradient logo). Inactive states are subtle until hovered.
            timeframe === days
              ? 'bg-violet-500 text-white shadow-sm'
              : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
          )}
        >
          {label}
        </button>
      ))}
    </fieldset>
  )
}
