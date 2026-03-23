// WHY: All network requests go through this single function.
// Benefits: one place to set base URL, add auth headers later, handle
// CoinGecko's unusual error format, and log/trace requests.
// We deliberately avoid axios — native fetch is sufficient and has no bundle cost.

// WHY: In development, requests go to /coingecko/api/v3 which Vite proxies to
// api.coingecko.com server-side — avoiding browser CORS restrictions.
// In production (served from a real domain or behind a reverse proxy), you'd
// replace this with your own backend or a CoinGecko Pro key with CORS headers.
const BASE_URL = '/coingecko/api/v3'

// WHY: A custom error class lets callers use `instanceof RateLimitError`
// to distinguish rate-limit errors from other failures — without string matching.
export class RateLimitError extends Error {
  constructor() {
    super('CoinGecko rate limit reached. Please wait before retrying.')
    this.name = 'RateLimitError'
  }
}

export async function apiFetch<T = unknown>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  })

  // WHY: Check HTTP status BEFORE parsing JSON. A non-2xx response is always
  // an error regardless of the body content.
  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText}`)
  }

  const data = (await response.json()) as T

  // WHY: CoinGecko free tier returns HTTP 200 even for rate-limit errors.
  // The actual error is in the body: { status: { error_code: 429 } }
  // We check for this pattern after successful HTTP status check.
  if (
    data !== null &&
    typeof data === 'object' &&
    'status' in data &&
    typeof (data as Record<string, unknown>).status === 'object' &&
    (data as { status: { error_code?: number } }).status?.error_code === 429
  ) {
    throw new RateLimitError()
  }

  return data
}
