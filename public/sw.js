/**
 * TuneForge service worker - offline-first caching (plan section 3.10, P3).
 *
 * This file is served verbatim from `public/`. It is NOT bundled, NOT type
 * checked, and must stay dependency-free: no imports from the app, no build
 * step. If you need a new behaviour, edit it here and bump CACHE_VERSION.
 *
 * ---------------------------------------------------------------------------
 * DEPLOYING A NEW VERSION
 * ---------------------------------------------------------------------------
 * Increment CACHE_VERSION below on every deploy. All cache names derive from
 * it, so bumping the constant makes every previously cached response
 * unreachable: `activate` deletes the old caches and the next fetch re-fills
 * them from the new build.
 *
 * If you deploy and do NOT bump, users keep being served the previous build's
 * HTML and chunks out of CacheStorage, and the app looks broken.
 *
 * ---------------------------------------------------------------------------
 * CACHE STRATEGY (chosen per request type - do not blanket-cache)
 * ---------------------------------------------------------------------------
 *   Navigations (page loads)   network-first, fall back to the cached page,
 *                              then to /offline.html, then a minimal inline
 *                              offline response.
 *   /api/* and Next data       network-first, fall back to the last good
 *                              response so a read still works offline.
 *   Static assets              cache-first. /_next/static/* is content-hashed
 *                              and served `immutable` by next.config.js;
 *                              files in public/ are served with a 1-day
 *                              max-age. These never change under a given URL.
 *   Everything else same-origin network-first into the runtime data cache.
 *
 * Never cached: non-GET requests, cross-origin requests, and any response that
 * is opaque, an error, or a partial (206) response.
 *
 * Writes are NOT handled here at all - this worker only reads. TuneForge
 * persists to localStorage and has no outbound write queue, so there is no
 * `sync` event to service and no client to poke.
 */

/* eslint-env serviceworker */
'use strict'

/**
 * Bump on every deploy. See "DEPLOYING A NEW VERSION" above.
 */
const CACHE_VERSION = '2'

/** Cache names are `<PREFIX>-<purpose>-v<CACHE_VERSION>`. */
const CACHE_PREFIX = 'forza-colors'
const SHELL_CACHE = `${CACHE_PREFIX}-v${CACHE_VERSION}`
const PAGES_CACHE = `${CACHE_PREFIX}-pages-v${CACHE_VERSION}`
const DATA_CACHE = `${CACHE_PREFIX}-data-v${CACHE_VERSION}`
const CURRENT_CACHES = [SHELL_CACHE, PAGES_CACHE, DATA_CACHE]

/**
 * Any cache starting with this is ours and may be deleted on activate.
 * Deliberately broader than CACHE_PREFIX so that caches written by the
 * previous generation of this worker (forza-static-*, forza-dynamic-*) are
 * cleaned up on the first activate after deploy.
 */
const OWNED_CACHE_PREFIX = 'forza-'

/** Static fallback document, precached on install. */
const OFFLINE_URL = '/offline.html'

/**
 * The app shell: enough to boot TuneForge with no network at all.
 * Keep this list small - every entry is downloaded by every user on install.
 * next.config.js sets `trailingSlash: true`, so pages are cached with a
 * trailing slash.
 */
const APP_SHELL = ['/', '/tuneforge/', OFFLINE_URL, '/manifest.json', '/icon.svg']

/**
 * File extensions treated as immutable static assets.
 *
 * Note the tension with next.config.js, which serves /api/* with
 * `Cache-Control: no-store`. HTTP caching and CacheStorage are independent:
 * we deliberately store API GET responses in CacheStorage anyway, because that
 * is the only way a read can succeed offline. The no-store header stops the
 * browser HTTP cache from serving them; it does not prevent us caching a
 * copy for offline use.
 */
const STATIC_EXTENSION = /\.(?:js|mjs|css|map|woff2?|ttf|otf|eot|png|jpe?g|gif|svg|webp|avif|ico|bmp|hdr|glb|gltf|bin|mp4|webm|json|txt|tga|max|fbx)$/i

/**
 * Absolute last-resort offline document. Only used if /offline.html is not in
 * CacheStorage either (e.g. a first visit that never completed install).
 */
const MINIMAL_OFFLINE_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Offline - TuneForge</title>
<style>
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#0a0e17;color:#e5e7eb;
       display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:1.5rem}
  main{max-width:32rem;text-align:center}
  h1{font-size:1.5rem;margin:0 0 .75rem}
  p{line-height:1.6;color:#9ca3af}
  button{margin-top:1.5rem;padding:.6rem 1.2rem;border:0;border-radius:.5rem;background:#3b82f6;color:#fff;
         font-size:.95rem;cursor:pointer}
</style>
</head>
<body>
<main>
  <h1>You are offline</h1>
  <p>This page has not been cached yet. Previously visited pages still work.</p>
  <button onclick="location.reload()">Try again</button>
</main>
</body>
</html>`

/* ------------------------------------------------------------------ *
 * Helpers
 * ------------------------------------------------------------------ */

/**
 * Only cache a plain, complete, same-origin 200. This rejects opaque
 * responses (status 0), errors, redirects and 206 partials - all of which
 * corrupt a cache entry and then serve that corruption back later.
 */
function isCacheable(response) {
  if (!response) return false
  if (response.type === 'opaque' || response.type === 'opaqueredirect') return false
  if (response.status !== 200) return false
  return true
}

/**
 * Cache ceilings. DATA_CACHE holds /api/* GETs keyed by full URL, so it can
 * grow without bound and holds session-scoped entries (`/api/favorites`).
 * Evict oldest-first on every write; `cache.keys()` returns insertion order.
 */
const MAX_DATA_ENTRIES = 100
const MAX_DATA_BYTES = 24 * 1024 * 1024

async function pruneCache(cacheName, maxEntries, maxBytes) {
  const cache = await caches.open(cacheName)
  const keys = await cache.keys()
  if (keys.length <= maxEntries) return

  let bytes = 0
  const sizes = new Map()
  for (const key of keys) {
    const response = await cache.match(key)
    const length = Number(response && response.headers.get('content-length'))
    const size = Number.isFinite(length) ? length : 0
    sizes.set(key, size)
    bytes += size
  }

  let index = 0
  while (index < keys.length && (keys.length - index > maxEntries || bytes > maxBytes)) {
    const victim = keys[index]
    const size = sizes.get(victim) || 0
    try {
      await cache.delete(victim)
      bytes -= size
    } catch (error) {
      console.warn('[sw] prune failed for', victim.url, error && error.message)
    }
    index += 1
  }
}

async function putInCache(cacheName, request, response) {
  try {
    const cache = await caches.open(cacheName)
    await cache.put(request, response.clone())
    if (cacheName === DATA_CACHE) {
      await pruneCache(DATA_CACHE, MAX_DATA_ENTRIES, MAX_DATA_BYTES)
    }
  } catch (error) {
    // Quota exceeded, or the request is not cacheable. Never fail the fetch
    // because of a cache write - the network response is still good.
    console.warn('[sw] cache write failed', cacheName, request.url, error && error.message)
  }
}

async function notifyClients(message) {
  try {
    const clientList = await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })
    clientList.forEach(client => client.postMessage(message))
  } catch (error) {
    console.warn('[sw] failed to notify clients', error && error.message)
  }
}

/**
 * App Router internal requests. Client-side navigations fetch the page's RSC
 * payload with an `RSC` header and a `_rsc=<nonce>` query param. Those URLs are
 * unique per navigation, so caching them would grow without bound, and serving
 * a stale payload against fresh HTML corrupts the router. Bypass entirely.
 */
function isRouterInternalRequest(request, url) {
  if (url.searchParams.has('_rsc')) return true
  return (
    request.headers.has('rsc') ||
    request.headers.has('next-router-prefetch') ||
    request.headers.has('next-router-state-tree')
  )
}

function isStaticAsset(url, request) {
  // Content-hashed by the build, served `immutable` - the archetypal
  // cache-first URL.
  if (url.pathname.startsWith('/_next/static/')) return true
  // Next image optimizer output, keyed by w/q/url in the query string.
  if (url.pathname.startsWith('/_next/image')) return true

  const destination = request.destination
  if (destination === 'script' || destination === 'style' || destination === 'font' || destination === 'image') {
    return true
  }

  return STATIC_EXTENSION.test(url.pathname)
}

/* ------------------------------------------------------------------ *
 * Strategies
 * ------------------------------------------------------------------ */

/**
 * Cache-first. For immutable assets only. If both cache and network fail there
 * is nothing to return, so hand back a network error rather than hanging.
 */
async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request)
  if (cached) return cached

  try {
    const response = await fetch(request)
    if (isCacheable(response)) {
      await putInCache(cacheName, request, response)
    }
    return response
  } catch (error) {
    console.warn('[sw] cache-first miss and network failed', request.url, error && error.message)
    return Response.error()
  }
}

/**
 * Stale-while-revalidate, for un-hashed data files whose URL never changes
 * (`/carColors.json` and friends). The URL is stable across deploys, so
 * cache-first would pin users to a deploy-time copy forever - content edits
 * would never reach them. Serving the cached copy immediately keeps the ~10 MB
 * payload off the critical path, while a background refresh updates the copy
 * for next time. Self-heals within one visit.
 */
async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request)

  const revalidate = fetch(request)
    .then(async response => {
      if (isCacheable(response)) {
        await putInCache(cacheName, request, response.clone())
      }
      return response
    })
    .catch(error => {
      console.warn('[sw] revalidate failed', request.url, error && error.message)
      return null
    })

  if (cached) {
    // Do not await: the cached copy goes back immediately and the refresh
    // continues in the background.
    return cached
  }

  const fresh = await revalidate
  return fresh || Response.error()
}

/**
 * Network-first with a cache fallback: always prefer fresh data, serve the last
 * good copy when the network is unavailable.
 */
async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName)
  try {
    const response = await fetch(request)
    if (isCacheable(response)) {
      await putInCache(cacheName, request, response)
    }
    return response
  } catch (error) {
    const cached = await cache.match(request)
    if (cached) {
      console.log('[sw] offline, serving stale copy of', request.url)
      return cached
    }
    console.warn('[sw] network failed and nothing cached', request.url, error && error.message)
    return Response.error()
  }
}

/**
 * Navigations: network-first so a deploy is picked up immediately, falling
 * back to the cached document so the app shell still boots offline.
 */
async function handleNavigation(request) {
  const cache = await caches.open(PAGES_CACHE)
  try {
    const response = await fetch(request)
    if (isCacheable(response)) {
      await putInCache(PAGES_CACHE, request, response)
    }
    return response
  } catch (error) {
    // ignoreSearch so a cache-busting query string (chunkErrorHandler appends
    // __reload=<ts>) still matches the clean cached URL.
    const cached = (await cache.match(request, { ignoreSearch: true })) || (await cache.match(request))
    if (cached) {
      console.log('[sw] offline, serving cached page', request.url)
      return cached
    }
    console.warn('[sw] offline with no cached page for', request.url)
    return offlineFallbackResponse()
  }
}

/**
 * Precache /offline.html if we have it, otherwise synthesise a minimal page.
 * Must never throw: this is the last thing standing between the user and the
 * browser own error page.
 */
async function offlineFallbackResponse() {
  try {
    const cached = await caches.match(OFFLINE_URL)
    if (cached) return cached
  } catch (error) {
    console.warn('[sw] offline.html lookup failed', error && error.message)
  }
  return new Response(MINIMAL_OFFLINE_HTML, {
    status: 503,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

/* ------------------------------------------------------------------ *
 * Lifecycle
 * ------------------------------------------------------------------ */

self.addEventListener('install', event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SHELL_CACHE)
      // `cache: 'reload'` bypasses the HTTP cache so we do not precache a
      // stale document from the previous deploy.
      const results = await Promise.allSettled(
        APP_SHELL.map(url => cache.add(new Request(url, { cache: 'reload' })))
      )
      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          // One missing asset must not abort the whole install.
          console.warn('[sw] precache failed for', APP_SHELL[index], result.reason && result.reason.message)
        }
      })
      // Take over as soon as the new worker is ready rather than waiting for
      // every tab to close; the registration module surfaces the update prompt.
      await self.skipWaiting()
    })()
  )
})

self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys()
      const stale = names.filter(
        name => name.startsWith(OWNED_CACHE_PREFIX) && !CURRENT_CACHES.includes(name)
      )
      await Promise.all(stale.map(name => caches.delete(name)))
      if (stale.length > 0) {
        console.log('[sw] deleted stale caches', stale.join(', '))
      }

      await self.clients.claim()

      // Delivered to the page as a `tuneforge:sw-message` CustomEvent, the
      // only path by which cache-generation changes reach the UI.
      await notifyClients({ type: 'VERSION_UPDATE', version: CACHE_VERSION })
    })()
  )
})

self.addEventListener('fetch', event => {
  const { request } = event

  // Writes are the app business. Never touch a non-GET request.
  if (request.method !== 'GET') return

  // Leave blob:, data: and other non-HTTP schemes alone.
  let url
  try {
    url = new URL(request.url)
  } catch (error) {
    return
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return

  // Cross-origin: do not intercept. This keeps us out of opaque-response
  // territory and avoids caching third-party assets under our cache names.
  if (url.origin !== self.location.origin) return

  if (isRouterInternalRequest(request, url)) return

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request))
    return
  }

  // API routes and Next.js data requests: fresh when online, stale when not.
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/_next/data/')) {
    event.respondWith(networkFirst(request, DATA_CACHE))
    return
  }

  if (url.pathname.endsWith('.json')) {
    // Stable URL, no content hash: revalidate in the background rather than
    // pinning the user to whatever was cached at install time.
    event.respondWith(staleWhileRevalidate(request, DATA_CACHE))
    return
  }

  if (isStaticAsset(url, request)) {
    event.respondWith(cacheFirst(request, SHELL_CACHE))
    return
  }

  // Anything else same-origin.
  event.respondWith(networkFirst(request, DATA_CACHE))
})

