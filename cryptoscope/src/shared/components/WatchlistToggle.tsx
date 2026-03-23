// src/shared/components/WatchlistToggle.tsx
// WHY: WatchlistToggle is in shared/components/ (not features/watchlist/)
// because it is used in TWO features: features/markets (every coin row has a
// toggle) and features/watchlist (the watchlist page). A component used
// by multiple features belongs in shared/.
import { Star } from 'lucide-react'
import { useWatchlistStore } from '@/shared/stores/watchlistStore'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface Props {
  coinId: string
  className?: string
}

export function WatchlistToggle({ coinId, className }: Props) {
  // WHY: We subscribe to these two store values separately (not the whole store)
  // so this component only re-renders when the relevant pieces change.
  const isWatched = useWatchlistStore((s) => s.has(coinId))
  const toggle = useWatchlistStore((s) => s.toggle)

  return (
    <Button
      variant='ghost'
      size='icon'
      onClick={() => toggle(coinId)}
      // WHY: aria-label includes the coinId so assistive technology tells the
      // user WHICH coin they are adding/removing — not just "button".
      aria-label={
        isWatched ? `Remove ${coinId} from watchlist` : `Add ${coinId} to watchlist`
      }
      className={cn('transition-colors', className)}
    >
      <Star
        className={cn(
          'h-4 w-4 transition-colors',
          // WHY: fill-current makes the star visually "filled in" when watched.
          isWatched
            ? 'fill-yellow-400 text-yellow-400'
            : 'fill-none text-muted-foreground hover:text-yellow-400',
        )}
      />
    </Button>
  )
}
