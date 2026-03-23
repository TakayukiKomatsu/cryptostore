// WHY: MSW handlers define what the "fake server" responds to during tests.
// We keep handlers here and override them per-test with server.use() for
// specific scenarios. This file only has a minimal default fallback.
import { http, HttpResponse } from 'msw'

export const handlers = [
  // Default pass-through — individual tests add specific handlers via server.use()
]
