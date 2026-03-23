// src/features/coin-detail/components/PriceChart.tsx
// WHY: Purely presentational — receives already-fetched chart data as props.
// Data fetching is the hook's responsibility; this component only renders.
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { NameType, ValueType } from 'recharts/types/component/DefaultTooltipContent'
// WHY: In Recharts v3, TooltipContentProps (not TooltipProps) carries the
// runtime props injected by Recharts into the custom content component:
// active, payload, label, coordinate, etc.
import type { TooltipContentProps } from 'recharts/types/component/Tooltip'
import type { ChartPoint } from '../types'

interface Props {
  data: ChartPoint[]
  coinName: string
}

// WHY: Custom tooltip instead of Recharts default because the default shows
// raw millisecond timestamps and unformatted numbers — not user-friendly.
function CustomTooltip({ active, payload, label }: TooltipContentProps<ValueType, NameType>) {
  if (!active || !payload?.length) return null
  const price = payload[0]?.value as number | undefined
  const date = new Date(label as number)

  return (
    <div className="rounded-lg border border-border/50 bg-background/95 px-3 py-2 shadow-xl backdrop-blur-sm">
      <p className="text-[11px] text-muted-foreground">
        {date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
        })}
      </p>
      <p className="font-mono text-sm font-semibold">
        {price !== undefined
          ? new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
              maximumSignificantDigits: 6,
            }).format(price)
          : '—'}
      </p>
    </div>
  )
}

export function PriceChart({ data, coinName }: Props) {
  // WHY: Chart color reflects direction — green if price went up over the period,
  // red if it went down. This is a standard convention in financial charts.
  const firstPrice = data[0]?.price ?? 0
  const lastPrice = data.at(-1)?.price ?? 0
  const isPositive = lastPrice >= firstPrice
  const chartColor = isPositive ? '#10b981' : '#ef4444' // emerald-500 / red-500

  // WHY: Unique gradient ID per coin name prevents SVG gradient ID conflicts
  // when multiple charts render simultaneously (unlikely here but good practice).
  const gradientId = `price-grad-${coinName.replace(/\s+/g, '-').toLowerCase()}`

  return (
    // WHY: ResponsiveContainer fills its parent's width. Never hardcode width
    // in Recharts — it breaks responsive layouts.
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: 5 }}>
        <defs>
          {/* WHY: Gradient fill fades from the chart color to transparent at the
              bottom, creating a professional financial-chart look without appearing
              as a solid filled rectangle. */}
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={chartColor} stopOpacity={0.25} />
            <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
          </linearGradient>
        </defs>

        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-border/30" />

        <XAxis
          dataKey="time"
          tickFormatter={(ts: number) =>
            new Date(ts).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            })
          }
          tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
          tickLine={false}
          axisLine={false}
          // WHY: 'preserveStartEnd' shows the first and last tick labels,
          // giving clear time bounds without cluttering the axis.
          interval="preserveStartEnd"
        />

        <YAxis
          tickFormatter={(v: number) =>
            new Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
              notation: 'compact',
              maximumFractionDigits: 0,
            }).format(v)
          }
          tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }}
          tickLine={false}
          axisLine={false}
          width={72}
          // WHY: 'auto' domain lets Recharts calculate min/max from the data,
          // so price movements are visible even when the range is small.
          domain={['auto', 'auto']}
        />

        {/* WHY: Pass CustomTooltip as a render function, not an element (<CustomTooltip />).
            In Recharts v3, TooltipContentProps has required fields that TypeScript
            would complain about on an uninstantiated element. A render function receives
            the fully populated props from Recharts at runtime. */}
        <Tooltip content={(props) => <CustomTooltip {...props} />} />

        <Area
          type="monotone"
          dataKey="price"
          stroke={chartColor}
          strokeWidth={2}
          fill={`url(#${gradientId})`}
          // WHY: dot={false} avoids rendering a dot per data point — at 365 days
          // of hourly data (8760 points) this would be very noisy and slow.
          dot={false}
          // WHY: activeDot shows only on hover — clean indicator without clutter.
          activeDot={{ r: 4, fill: chartColor, strokeWidth: 0 }}
          name={coinName}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
