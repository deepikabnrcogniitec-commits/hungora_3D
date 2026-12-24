/** Thin client for the existing Hungora backend. All pages talk to it through here. */

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public fields: Record<string, string> = {},
  ) {
    super(message)
  }
}

const OFFLINE = 'Could not reach Hungora. Check your internet connection and try again.'

type Options = { method?: string; body?: unknown; headers?: Record<string, string>; signal?: AbortSignal }

export type Envelope<T> = { data: T; message?: string; meta?: { pagination?: { page: number; limit: number; total: number; totalPages?: number; pages?: number } } }

export async function request<T>(path: string, { method = 'GET', body, headers, signal }: Options = {}): Promise<Envelope<T>> {
  let res: Response
  try {
    res = await fetch(`/api${path}`, {
      method,
      signal,
      headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : null), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e
    throw new ApiError(OFFLINE, 0)
  }
  const type = res.headers.get('content-type') ?? ''
  const json = type.includes('json') ? await res.json().catch(() => null) : null
  if (!res.ok || !json) {
    const fields: Record<string, string> = {}
    for (const e of Array.isArray(json?.errors) ? json.errors : []) {
      const key = e.path ?? e.param ?? e.field
      if (key && !fields[key]) fields[key] = e.msg ?? e.message
    }
    const fallback = res.status === 429 ? 'Too many requests. Please wait a minute and try again.' : res.status >= 500 || !json ? OFFLINE : 'Something went wrong. Please try again.'
    throw new ApiError(json?.message || fallback, res.status, fields)
  }
  return json
}

/** Our own uploads are stored as absolute URLs, often with a localhost origin. The site is on the same domain, so load them by path. */
export function sameOrigin(url: string) {
  const m = url.match(/^https?:\/\/[^/]+(\/uploads\/.+)$/i)
  return m ? m[1] : url
}
