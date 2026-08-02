/**
 * Utility to detect and recover from webpack/Next.js chunk-load failures.
 *
 * "Failed to load chunk /_next/static/chunks/xxx.js" happens when a deployed
 * bundle changes between page loads — the browser has cached HTML/JS that
 * references a chunk hash that no longer exists on the server. It's very
 * common on Vercel/Netlify after a redeploy, especially for lazily-loaded
 * components (dynamic imports).
 *
 * The correct recovery is a full reload so the browser fetches the fresh
 * HTML that points at the current chunk manifest.
 */

const CHUNK_ERROR_PATTERNS = [
  /loading chunk/i,
  /failed to fetch dynamically imported module/i,
  /error loading dynamically imported module/i,
  /importing a module script failed/i,
  /unable to preload css/i,
  /chunk load error/i,
]

/**
 * Returns true if the error is a chunk-load / dynamic-import failure.
 */
export function isChunkLoadError(error: unknown): boolean {
  if (!error) return false
  const message = error instanceof Error ? error.message : String(error)
  if (!message) return false

  // Next.js 13+/webpack 5 emits this on failed dynamic imports.
  if (/Failed to load chunk|Failed to fetch dynamically imported module/.test(message)) {
    return true
  }

  return CHUNK_ERROR_PATTERNS.some(re => re.test(message))
}

/**
 * Reloads the page after a chunk-load failure. Uses sessionStorage to avoid
 * an infinite reload loop if the chunk is genuinely broken (e.g. an
 * unrecoverable build state). Returns true if a reload was triggered.
 */
export function recoverFromChunkError(error: unknown): boolean {
  if (!isChunkLoadError(error)) return false
  if (typeof window === 'undefined') return false

  try {
    const KEY = 'chunk-error-reload-count'
    const count = Number(sessionStorage.getItem(KEY) || 0)

    // Cap at 2 auto-reloads to avoid an infinite loop if chunks are truly broken.
    if (count >= 2) {
      sessionStorage.removeItem(KEY)
      return false
    }

    sessionStorage.setItem(KEY, String(count + 1))

    // A stale service worker is a common cause of persistent chunk errors — it
    // may be serving an old cached chunk manifest. Unregister it (best-effort)
    // so the reload fetches everything fresh from the network.
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then(registrations => Promise.all(registrations.map(r => r.unregister())))
        .catch(() => {})
    }

    // Cache-bust: append a nonce so we never serve a stale SW/HTTP cache.
    const separator = window.location.href.includes('?') ? '&' : '?'
    const url = `${window.location.pathname}${window.location.search}${separator}__reload=${Date.now()}`
    window.location.replace(url)
    return true
  } catch {
    // sessionStorage may be unavailable (privacy mode / blocked). Fall back to
    // a plain reload as a last resort.
    try {
      window.location.reload()
      return true
    } catch {
      return false
    }
  }
}
