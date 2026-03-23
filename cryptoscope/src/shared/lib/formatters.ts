// src/shared/lib/formatters.ts
// WHY: All currency formatting lives here — not scattered across components.
// When the user changes their base currency, every component that imports
// these helpers will automatically format correctly. No global find-replace needed.
import type { Currency } from '../stores/userStore'

// WHY: Crypto currencies don't work with Intl.NumberFormat's style:'currency'
// (it only knows ISO 4217 codes like USD/EUR, not BTC/ETH). We use the
// standard Unicode symbols instead: ₿ for Bitcoin, Ξ (Xi) for Ethereum.
const CRYPTO_SYMBOLS: Record<string, string> = {
  btc: '₿',
  eth: 'Ξ',
}

// WHY: isCrypto separates fiat (handled by Intl) from crypto (handled manually).
function isCrypto(currency: Currency): boolean {
  return currency === 'btc' || currency === 'eth'
}

// formatPrice — for individual coin prices.
// WHY: Price formatting varies by magnitude:
//   - Large fiat prices (≥1): 2 fixed decimal places  → $65,432.10
//   - Small fiat prices (<1): 4 significant digits     → $0.0000123
//   - Crypto prices: always 6 significant digits       → ₿0.000043
export function formatPrice(value: number | null | undefined, currency: Currency): string {
  if (value == null) return '—'

  if (isCrypto(currency)) {
    return `${CRYPTO_SYMBOLS[currency]}${new Intl.NumberFormat('en-US', {
      maximumSignificantDigits: 6,
    }).format(value)}`
  }

  const currencyCode = currency.toUpperCase()

  if (value >= 1) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value)
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode,
    maximumSignificantDigits: 4,
  }).format(value)
}

// formatCompact — for market caps, volumes, FDV.
// WHY: "compact" notation (1.2T, 45.6B) prevents very wide columns in the table.
export function formatCompact(value: number | null | undefined, currency: Currency): string {
  if (value == null) return '—'

  if (isCrypto(currency)) {
    return `${CRYPTO_SYMBOLS[currency]}${new Intl.NumberFormat('en-US', {
      notation: 'compact',
      maximumFractionDigits: 2,
    }).format(value)}`
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    notation: 'compact',
    maximumFractionDigits: 2,
  }).format(value)
}

// formatPrecise — for tooltips and stat cards where space isn't constrained.
// WHY: 6 significant digits preserves precision for both $65,000 and $0.000001.
export function formatPrecise(value: number | null | undefined, currency: Currency): string {
  if (value == null) return '—'

  if (isCrypto(currency)) {
    return `${CRYPTO_SYMBOLS[currency]}${new Intl.NumberFormat('en-US', {
      maximumSignificantDigits: 6,
    }).format(value)}`
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    maximumSignificantDigits: 6,
  }).format(value)
}

// currencyLabel — returns a short symbol for column headers / labels.
// WHY: The table header says "Price (BTC)" when the user picks Bitcoin,
// making it obvious the column is in their chosen currency.
export function currencyLabel(currency: Currency): string {
  // WHY: Non-null assertion is safe — CRYPTO_SYMBOLS is keyed by 'btc'|'eth'
  // and isCrypto() guarantees we only reach this branch for those two values.
  if (isCrypto(currency)) return CRYPTO_SYMBOLS[currency] as string
  return currency.toUpperCase()
}
