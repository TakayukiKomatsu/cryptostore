// WHY: We test the API client with msw (Mock Service Worker) instead of
// mocking fetch directly. MSW intercepts at the network level, so our tests
// exercise the real fetch/JSON pipeline — only the server response is faked.

import { HttpResponse, http } from 'msw'
import { describe, expect, it } from 'vitest'
import { apiFetch, RateLimitError } from '@/shared/lib/api'
import { server } from '@/test/mocks/server'

describe('apiFetch', () => {
  it('returns parsed JSON on success', async () => {
    server.use(
      http.get('http://localhost/coingecko/api/v3/ping', () =>
        HttpResponse.json({ gecko_says: 'to the moon!' }),
      ),
    )
    const result = await apiFetch('/ping')
    expect(result).toEqual({ gecko_says: 'to the moon!' })
  })

  it('throws on non-2xx HTTP status', async () => {
    server.use(
      http.get('http://localhost/coingecko/api/v3/ping', () =>
        HttpResponse.json({}, { status: 500 }),
      ),
    )
    await expect(apiFetch('/ping')).rejects.toThrow('API error: 500')
  })

  it('throws RateLimitError on CoinGecko 200 + error_code 429 body', async () => {
    // WHY: CoinGecko's free tier returns 200 OK with an error JSON body for
    // rate limits — not a proper 429 HTTP status. We must check the body too.
    server.use(
      http.get('http://localhost/coingecko/api/v3/ping', () =>
        HttpResponse.json({
          status: { error_code: 429, error_message: 'You exceeded the Rate Limit' },
        }),
      ),
    )
    await expect(apiFetch('/ping')).rejects.toThrow(RateLimitError)
  })
})
