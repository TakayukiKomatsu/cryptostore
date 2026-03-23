// src/routes/settings.tsx
// WHY: Settings is a pure client-side form — no API calls, no Suspense needed.
// All reads and writes go directly to userStore which persists to localStorage.
import { createFileRoute } from '@tanstack/react-router'
import { Settings2 } from 'lucide-react'
import {
  COINS_PER_PAGE_OPTIONS,
  type CoinsPerPage,
  CURRENCIES,
  type Currency,
  DEFAULT_TIMEFRAME_OPTIONS,
  type Timeframe,
  useUserStore,
} from '@/shared/stores/userStore'

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})

// WHY: A small wrapper for each settings section so the layout is consistent —
// each section has a title, a divider, and its controls below.
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border/50 bg-card p-6">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h2>
      {children}
    </div>
  )
}

// WHY: OptionButton is a pill-style toggle that looks like the TimeframeSelector.
// Using buttons instead of a <select> keeps the UI consistent with the rest of the app.
function OptionButton<T extends string | number>({
  value,
  current,
  label,
  onSelect,
}: {
  value: T
  current: T
  label: string
  onSelect: (v: T) => void
}) {
  const isActive = value === current
  return (
    <button
      type="button"
      onClick={() => onSelect(value)}
      aria-pressed={isActive}
      className={
        isActive
          ? 'rounded-lg bg-violet-500 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors'
          : 'rounded-lg border border-border/50 bg-muted/30 px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground'
      }
    >
      {label}
    </button>
  )
}

function SettingsPage() {
  const {
    username,
    baseCurrency,
    defaultTimeframe,
    coinsPerPage,
    setUsername,
    setBaseCurrency,
    setDefaultTimeframe,
    setCoinsPerPage,
  } = useUserStore()

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Settings2 className="h-6 w-6 text-violet-400" />
        <div>
          <h1 className="text-2xl font-bold">Settings</h1>
          <p className="text-sm text-muted-foreground">Preferences are saved automatically</p>
        </div>
      </div>

      {/* Profile */}
      <Section title="Profile">
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium">Display name</span>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. Takayuki"
            maxLength={32}
            // WHY: No form submit needed — Zustand writes on every keystroke and
            // persists to localStorage, so the value is saved as the user types.
            className="w-full rounded-lg border border-border/50 bg-background px-3 py-2 text-sm outline-none ring-violet-500/50 transition-shadow focus:ring-2"
          />
          <p className="mt-1 text-xs text-muted-foreground">Shown in the nav bar when set.</p>
        </label>
      </Section>

      {/* Currency */}
      <Section title="Base Currency">
        <p className="mb-3 text-sm text-muted-foreground">
          All prices, market caps, and charts will display in this currency.
        </p>
        <div className="flex flex-wrap gap-2">
          {CURRENCIES.map(({ value, label }) => (
            <OptionButton<Currency>
              key={value}
              value={value}
              current={baseCurrency}
              label={label}
              onSelect={setBaseCurrency}
            />
          ))}
        </div>
      </Section>

      {/* Default timeframe */}
      <Section title="Default Chart Timeframe">
        <p className="mb-3 text-sm text-muted-foreground">
          The chart timeframe shown when opening a coin for the first time.
        </p>
        <div className="flex flex-wrap gap-2">
          {DEFAULT_TIMEFRAME_OPTIONS.map(({ days, label }) => (
            <OptionButton<Timeframe>
              key={days}
              value={days}
              current={defaultTimeframe}
              label={label}
              onSelect={setDefaultTimeframe}
            />
          ))}
        </div>
      </Section>

      {/* Coins per page */}
      <Section title="Coins Per Page">
        <p className="mb-3 text-sm text-muted-foreground">
          How many coins to show per page on the Markets and Watchlist tables.
        </p>
        <div className="flex flex-wrap gap-2">
          {COINS_PER_PAGE_OPTIONS.map((n) => (
            <OptionButton<CoinsPerPage>
              key={n}
              value={n}
              current={coinsPerPage}
              label={String(n)}
              onSelect={setCoinsPerPage}
            />
          ))}
        </div>
      </Section>
    </div>
  )
}
