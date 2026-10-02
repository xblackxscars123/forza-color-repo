# Offline Mode & Service Worker Setup

## Overview

This application uses a Service Worker to enable offline functionality and PWA capabilities. This document explains how it works, how to verify it's working, and troubleshooting steps.

Everything described here was read from the source of truth: `public/sw.js`, `lib/utils/swRegistration.ts`, `lib/utils/offlineDB.ts`, and `lib/utils/carDataCache.ts`, plus the two car-data call sites in `app/tuneforge/page.tsx`. Where a claim could not be verified from those files, it is marked as something to check rather than asserted.

## Architecture

### Components

1. **Service Worker** (`public/sw.js`)
   - Runs in a separate thread
   - Intercepts same-origin `GET` requests and caches responses
   - Serves cached content when offline
   - Detects version changes from its own `CACHE_VERSION` constant, not from an API

   The file is served **verbatim** from `public/`. It is not bundled, not transpiled, and not type checked. It must stay dependency-free: no imports, no build step. Changing its behaviour means editing this file and bumping `CACHE_VERSION`.

   The worker only **reads**: its file header states that writes are the app's business and, because TuneForge persists to `localStorage` with no outbound write queue, there is no `sync` event to service and no client message to post.

2. **Registration** (`lib/utils/swRegistration.ts`, mounted in `app/layout.js`)
   - `<ServiceWorkerRegistrar />` is rendered in the root layout (`app/layout.js:223`). It renders nothing and registers in an effect after hydration.
   - Registration is gated on `process.env.NODE_ENV === 'production'` and nothing else. There is **no** localStorage flag and **no** hostname allowlist.
   - Registration never throws: every failure path ends in a logger call and a `null` return. Nothing is awaited during render.
   - The worker URL is derived from `siteConfig.appUrl` when that origin matches the page, otherwise it falls back to the relative path `/sw.js` (a worker script must be same-origin with the page). Scope is `/`.

3. **Status Monitor** (`components/system/ServiceWorkerStatus.tsx`) — **REMOVED**
   - This file was orphaned: nothing imported or rendered it anywhere in the app, and it was listed in `maintenance/delete_orphaned_files.py`. It has been deleted, and it has been removed from that script's target list so the orphan sweep does not try to delete a file that no longer exists.
   - It was deleted rather than wired up because the capability it offered is already provided and because its two "status" surfaces were both inert or false:
     - Its SW status dot read `window.__SW_REGISTERED__` / `window.__SW_UPDATE_AVAILABLE__`; those globals existed only for this component and have been removed from `swRegistration.ts` along with it. `app/dev/sw-diagnostics` is the real status surface and is linked from `/sitemap`.
     - Its dev-only "Enable SW" button wrote `localStorage.setItem('DEV_SW_ENABLED', 'true')`. **Nothing in the repo ever read that key**, and the SW cannot be enabled in dev anyway (see "The service worker cannot be enabled in development").
     - Its "Update" button called `registration.update()` — a *check*, not an activation — which is the same thing `/dev/sw-diagnostics` → "Check for Updates" does.
   - Note the path in older revisions of this document was `app/components/ServiceWorkerStatus.tsx`; the real location was `components/system/ServiceWorkerStatus.tsx`.
   - Use `app/dev/sw-diagnostics` for status instead.

4. **Diagnostics** (`app/dev/sw-diagnostics/page.tsx`) — **live**
   - A real App Router route, linked from `app/sitemap/page.tsx:49`.
   - Shows registration state, scope, update availability, every CacheStorage name with its entry count (via `caches.keys()` + `cache.keys()`), and `/api/version` output.
   - Provides "Check for Updates" (sw-diagnostics/page.tsx:225), "Unregister" (`handleUnregisterSW`, page.tsx:113), and "Clear All Caches" (`caches.delete`, page.tsx:104) actions.
   - Caveat: its "HTTPS (required for SW)" quick-test checkbox is hardcoded to `window.location.protocol === 'https:'`, so it reads as failing on `http://localhost` even though localhost *is* a secure context and workers do register there.

5. **Version API** (`app/api/version/route.ts`) — **live, but not used by the worker**
   - Returns `{ version, commit, branch, buildTime, timestamp }` from `npm_package_version`, `VERCEL_GIT_COMMIT_SHA`, `VERCEL_GIT_COMMIT_REF`, `VERCEL_DEPLOYMENT_CREATED_AT`.
   - `public/sw.js` never fetches it. The only consumer in the app is the diagnostics page (`app/dev/sw-diagnostics/page.tsx:88`).
   - It is a build/deploy info endpoint, not the worker's cache-version source of truth.
   - **At risk of removal**: `app/api/version/route.ts` is listed in `maintenance/delete_orphaned_files.py` (line 38) and `maintenance/cleanup_log.json` (line 32) as a candidate for deletion. If it goes, the diagnostics page's version block will 404 unless that fetch is guarded. Check those scripts if the version panel stops working.

6. **Offline data layer** (`lib/utils/offlineDB.ts`) — **live for car data only; one object store**
   - A single versioned IndexedDB database, `TuneForgeOfflineDB`, currently version `3`.
   - **One object store: `carCache`.** The `tunes` and `communityTunes` stores (added in v2) and the stale v1 `queue` store (see "No outbound write queue") have all been removed.
   - **Why v3 is a safe destructive change**: no production code path ever wrote those three stores. `lib/utils/carDataCache.ts` is the only consumer of this module and only ever touches `carCache` (`cacheCars` / `getCachedCars`). The stores were created empty and stayed empty, so deleting them discards no user data.
   - A version bump is mandatory for this. Dropping a store from the schema constant does **not** remove it from a database that already exists: IndexedDB only runs `deleteObjectStore` inside `onupgradeneeded` at a *new* version. The v3 `onupgradeneeded` deletes `queue`, `tunes` and `communityTunes` when `db.objectStoreNames.contains(name)` — each call is guarded, because an unguarded `deleteObjectStore` throws `NotFoundError` on a fresh database that never had the store.
   - **Wiring status**: `offlineDB` is imported by `lib/utils/carDataCache.ts`, which is imported by `app/tuneforge/page.tsx`, so the `carCache` store is actively written and read today. The retired tune/community stores are gone rather than left inert: user-saved tunes persist to `localStorage` (`tl_v1_saves`) via `SaveDrawer` in `app/tuneforge/page.tsx:2629`, not via this database, so nothing was lost by removing them.
   - See "Offline IndexedDB Layer" below for the API and the never-throw fallback contract.

7. **App-side car data cache** (`lib/utils/carDataCache.ts`) — **new, live**
   - A cache-through read of `/api/tuneforge/cars`, used by `app/tuneforge/page.tsx`. Has two call sites (see "Car data call sites").
   - See "App-side car data cache" below for the full contract.

### Car data call sites

Both consumers of `/api/tuneforge/cars` live in `app/tuneforge/page.tsx`:

- **`loadCarDb()` (page.tsx:5036, called at page.tsx:4347)** — the car picker / garage data. Calls `fetchCarData()`, maps the result through `mapApiCar`, and returns `{ cars, fromCache }`. The picker sets `carDbNotice` from that: `"cache"` when the list came from the offline cache, `"unavailable"` when the list is empty, otherwise `null`. `carDbNotice` renders a status strip above the Make field (page.tsx:4599). The `MAKES` / `CAR_DB` fallback still applies when the list is empty — it is now labelled rather than silent. See "Visible degradation".
- **Gearing Lab stock-transmission effect (page.tsx:3186-3199)** — reads `({ cars, fromCache })` from `fetchCarData()`, derives the stock ratios via `findCar(cars, make, model, year)`, and sets `stockDataNotice` to `"cache"` (cached) or `"unavailable"` (no cache). That state renders a visible status strip. See "Visible degradation".

## Caching Strategy

The worker picks a strategy per request in its `fetch` handler. It does **not** blanket-cache.

| Request type | Strategy | Cache | Notes |
| --- | --- | --- | --- |
| Navigations (`request.mode === 'navigate'`) | Network first | `forza-colors-pages-v2` | On network failure, tries `cache.match(request, { ignoreSearch: true })` first so a cache-busting query string still matches the clean cached URL, then an exact match, then `/offline.html`, then a minimal inline HTML document returned with status `503`. There is **no** 8-second timeout. |
| `/api/*` and `/_next/data/*` | Network first | `forza-colors-data-v2` | Fresh when online; falls back to the last good cached copy so a read still succeeds offline. |
| Any same-origin path ending `.json` | **Stale while revalidate** | `forza-colors-data-v2` | Returns the cached copy immediately, revalidates in the background, and writes the fresh copy for next time. Self-heals within one visit. Dispatched **before** `isStaticAsset` (public/sw.js:426-431). See "Stale while revalidate for JSON" below. |
| Static assets | Cache first | `forza-colors-v2` | `/_next/static/*`, `/_next/image`, anything with `request.destination` of `script`/`style`/`font`/`image`, or a path matching the static-extension regex. Content-hashed and served `immutable` by `next.config.js`; files in `public/` get a 1-day `max-age`. These never change under a given URL. |
| Everything else same-origin | Network first | `forza-colors-data-v2` | Runtime data. |

The static-extension regex is: `js|mjs|css|map|woff2?|ttf|otf|eot|png|jpe?g|gif|svg|webp|avif|ico|bmp|hdr|glb|gltf|bin|mp4|webm|json|txt|tga|max|fbx`.

### Stale while revalidate for JSON

`.json` **is** in `STATIC_EXTENSION`, so `isStaticAsset()` also matches data files under `public/` — `carColors.json` and `tuneforge-cars.json`. Treating them as immutable cache-first assets was the most serious caching bug in this layer, and it is now fixed.

`public/carColors.json` is ~10.25 MB served from an **un-hashed, stable URL**. Cache-first therefore pinned every returning user to whatever copy happened to be cached at install time, **indefinitely**: color edits shipped with each deploy and never reached anyone who had already visited the site. Unlike `/_next/static/*`, nothing about that URL changes when its content does.

`staleWhileRevalidate(request, cacheName)` (public/sw.js:255-279) is dispatched for any same-origin path ending `.json` and routed to `DATA_CACHE`:

- Returns the cached copy **immediately**, so the ~10 MB payload never sits on the critical path.
- Kicks off `fetch(request)` in parallel. On a cacheable response it writes the fresh copy via `putInCache` for next time; on failure it logs `[sw] revalidate failed` and gives up for this visit.
- If nothing was cached, it awaits the network response instead and falls back to `Response.error()`.

The result is that a stale entry is served exactly once and is repaired in the background — the layer **self-heals within one visit**.

**Dispatch order is load-bearing.** The `.json` check sits *before* the `isStaticAsset` branch in the `fetch` handler (public/sw.js:426-431), not after it, precisely because `isStaticAsset` also matches `.json`. Moving it below silently reinstates the indefinite-staleness bug, and there is no test in the repo that would catch it.

### `DATA_CACHE` pruning

`DATA_CACHE` holds `/api/*` GETs keyed by full URL, so it can grow without bound, and it accumulates **session-scoped** entries such as `/api/favorites?sessionId=...` that are never valid again. Two ceilings are now enforced on every write into that cache (public/sw.js:137-138):

- `MAX_DATA_ENTRIES = 100`
- `MAX_DATA_BYTES = 24 * 1024 * 1024` (24 MB)

`putInCache()` calls `pruneCache(DATA_CACHE, MAX_DATA_ENTRIES, MAX_DATA_BYTES)` after every successful `cache.put` into `DATA_CACHE` (public/sw.js:169-181). `pruneCache()` (public/sw.js:140-167) reads `cache.keys()`, which preserves **insertion order**, then evicts **oldest-first (FIFO)** until both ceilings are satisfied. Byte size comes from each response's `content-length`; a missing or non-numeric length counts as `0`. Each delete is individually guarded so one failure logs `[sw] prune failed` and the sweep continues, and the whole call sits inside `putInCache`'s `try`, so a prune failure can never fail the fetch.

Two limits on this ceiling, so it is not over-trusted: it is a *bound*, not an invariant (a failed prune can leave the cache over it), and the byte budget is only as good as `content-length` — an opaque or length-less entry contributes nothing to the total and is constrained only by the 100-entry count.

### Never cached

These are the deliberate exclusions. Each one is a case where a cache entry would corrupt later reads:

- **Non-`GET` requests** — the worker returns before doing anything. Writes are app business.
- **Cross-origin requests** — not intercepted at all. This keeps the worker out of opaque-response territory and avoids storing third-party assets under its own cache names.
- **Non-HTTP(S) schemes** — `blob:`, `data:` and friends are left alone.
- **App Router RSC payloads** — bypassed entirely. A client-side navigation fetches the payload with an `RSC` header and a `_rsc=<nonce>` query param; those URLs are unique per navigation, so caching them would grow without bound, and serving a stale payload against fresh HTML corrupts the router. Bypass is triggered by a `_rsc` search param or by an `RSC`, `next-router-prefetch`, or `next-router-state-tree` request header.
- **Responses that are not a clean same-origin 200** — `isCacheable()` rejects `opaque` and `opaqueredirect` types and any status other than `200`. That excludes errors, redirects, and 206 partials, all of which would poison the cache entry and be served back later.

A failed cache *write* never fails the fetch. `putInCache()` catches quota and cacheability errors and logs a warning; the network response is still returned to the page.

## Version Management

### How Version Detection Works

The worker's cache version is a hardcoded constant, not a fetched value.

1. `public/sw.js` declares `CACHE_VERSION` at the top of the file and derives every cache name from it:

   ```
   CACHE_VERSION = '2'
   CACHE_PREFIX  = 'forza-colors'

   forza-colors-v2        // shell / static assets
   forza-colors-pages-v2  // navigations
   forza-colors-data-v2   // /api/*, /_next/data/*, .json, other same-origin
   ```

2. `/api/version` is **not** polled by the worker. It is not read on install, on activate, or during diagnostics. The only place it is fetched is `app/dev/sw-diagnostics/page.tsx`.

3. On `activate`, the worker lists `caches.keys()` and deletes any cache whose name starts with `OWNED_CACHE_PREFIX` (`forza-`) and is not one of the three current names, then calls `clients.claim()` and posts `{ type: 'VERSION_UPDATE', version }` to every window client.

4. `OWNED_CACHE_PREFIX` is deliberately broader than `CACHE_PREFIX`. That is what cleans up the previous generation of caches (`forza-static-*`, `forza-dynamic-*`, and any `forza-colors-v1.0.0` left by the old worker) on the first activate after a deploy.

5. `install` precaches the app shell with `cache: 'reload'` so it cannot precache a stale document from the previous deploy. Each entry is settled independently (`Promise.allSettled`), so one missing asset does not abort the install. The worker then calls `skipWaiting()` so a new build takes over without waiting for every tab to close.

6. The registration module surfaces the update: on `updatefound` then `installed` with a controller already present, it dispatches a `tuneforge:sw-update-available` window event (and every worker message is re-dispatched as `tuneforge:sw-message`).

7. **There is no client-side "activate the waiting worker" call, and there does not need to be.** The worker calls `skipWaiting()` in `install` (item 5) and `clients.claim()` in `activate`, so a new worker never lingers in the `waiting` state. `swRegistration.ts` used to export `applyServiceWorkerUpdate()` to post a `SKIP_WAITING` message; that export has been removed along with the orphaned `ServiceWorkerStatus` component, because a `SKIP_WAITING` message cannot be needed when the worker has already skipped waiting. Navigations are also network-first, so a reload always picks up a new deploy without any prompt. The `tuneforge:sw-*` events remain as a notification channel for anything that wants to react to a new version.

8. **Known issue (R1), deliberately left unfixed: the `skipWaiting()` + cache-purge race.** This is *not* a claim that the current behaviour is correct. It is a real failure mode that has been assessed and consciously accepted, and this document records it so the next reader does not mistake the arrangement in items 3 and 5 for a clean design.

   The sequence: `install` calls `await self.skipWaiting()` (public/sw.js:368), so a new worker activates even while tabs are still open; `activate` then deletes every non-current `forza-` cache, and `clients.claim()` takes over those open tabs. If one of those tabs requests an **old content-hashed chunk URL** (`/_next/static/...`) while the user is **offline** at that moment, the chunk was already purged, cannot be re-downloaded, and the page fails to load.

   Judged real but narrow, because it needs two conditions inside one live session at once: a **deploy**, and an **offline transition** after it. Online, the chunk simply re-downloads. Navigations are network-first, so the next reload fetches the new deploy and the app recovers.

   The eventual fix is to keep the **previous generation's shell cache alive for one extra cycle** (purge generation N-2 rather than everything non-current), so a tab can still fetch a chunk from the deploy it was actually loaded from.

   **Do not "fix" this by moving `skipWaiting()` after `activate`.** It must stay in `install`. Moving it would reintroduce the waiting-worker problem: the new worker would sit in `waiting`, and the `SKIP_WAITING` message handler that used to release it has been deleted, so nothing could ever activate it and the deploy would strand every open tab.

### Deploying a New Version

Increment `CACHE_VERSION` on **every** deploy. All cache names derive from it, so bumping the constant makes every previously cached response unreachable and the next fetch re-fills from the new build.

If you deploy and do **not** bump, users keep being served the previous build's HTML and chunks out of CacheStorage and the app looks broken. There is no content hash or `/api/version` check that would save you.

### App Version Display

`/api/version` reports:

- **Version**: `npm_package_version` from `package.json`
- **Commit**: `VERCEL_GIT_COMMIT_SHA` (first 7 chars), else `local`
- **Branch**: `VERCEL_GIT_COMMIT_REF`, else `local`
- **Build time**: `VERCEL_DEPLOYMENT_CREATED_AT`, else request time

These are shown on the diagnostics page. They are *not* the worker's cache version — that is `CACHE_VERSION`.

## Offline IndexedDB Layer

`lib/utils/offlineDB.ts` holds everything TuneForge needs to READ without a network, in one versioned database: `TuneForgeOfflineDB`, version `3`. It is independent of CacheStorage — CacheStorage caches HTTP responses, this stores structured records the app reads directly.

### Schema history

| Version | Stores | Notes |
| --- | --- | --- |
| v1 | `carCache`, `queue` | `queue` was for a planned offline write queue that was never built. Nothing read or wrote it. |
| v2 | `carCache`, `tunes`, `communityTunes` | Added planned persistence that was never wired up (tunes go to `localStorage`). Existing v1 databases kept an inert `queue` store, because `onupgradeneeded` only ever created what was missing and removed nothing. |
| **v3 (current)** | `carCache` | Deletes `queue`, `tunes` and `communityTunes`. |

v3 is a destructive schema change, and it is safe here only because none of the three retired stores can hold real user data: `lib/utils/carDataCache.ts` is this module's sole consumer and only ever touches `carCache`. The stores were created empty and stayed empty.

**If you ever drop a store again, bump `DB_VERSION`.** Removing a store from the schema constant alone does not remove it from a database that already exists — IndexedDB only runs `deleteObjectStore` inside `onupgradeneeded` at a *new* version. Guard every call with `db.objectStoreNames.contains(name)`; an unguarded `deleteObjectStore` throws `NotFoundError` on a fresh database that never had the store.

Verified empirically against real Chromium IndexedDB (a hand-built v2 database containing all four stores plus a row in each, then opened with the shipped `openOfflineDB()`):

| Scenario | Before | After |
| --- | --- | --- |
| Existing user with a v2 database | version 2, `[carCache, communityTunes, queue, tunes]` | version 3, `[carCache]` — `carCache` rows preserved; `transaction(['tunes'])` and `transaction(['queue'])` now throw `NotFoundError` |
| Fresh user, no database | (none) | version 3, `[carCache]` — the guarded deletes are a no-op, no `NotFoundError` |
| Re-opening an already-migrated v3 database | version 3, `[carCache]` | version 3, `[carCache]` — no upgrade fires, idempotent |

### Object stores

| Store | Key | Index | Holds |
| --- | --- | --- | --- |
| `carCache` | `key` (string) | `key` (unique) | Cached car records from `/api/tuneforge/cars`. Records are `{ key, car, fetchedAt }`. Written fire-and-forget by `carDataCache.ts` after a successful network read; read by `carDataCache.ts` as the offline fallback. |

There is **no** `queue`, `tunes` or `communityTunes` store. All three are removed by the v3 upgrade and are not recreated by `onupgradeneeded`.

### Exported API

The module exports a default object (`api`, the singleton) and the named type `CarCacheRecord`, plus the helper `carKey(make, model, year)`. There is **no** queue API, and there are no tune/community APIs.

- **Lifecycle**: `openOfflineDB()`
- **Cars**: `cacheCars(cars)`, `getCachedCars()`, `getCachedCar(make, model, year)`

`cacheCars` and `getCachedCars` are the only two methods with a production caller (`carDataCache.ts`). `getCachedCar` is currently uncalled but is retained as the single-record counterpart to `getCachedCars`.

The previously exported `SavedTuneRecord` / `CommunityTuneRecord` types, the tune and community methods, `clearOfflineCache()`, and the `isOfflineCapable()` re-export were all removed as dead code. `isOfflineCapable` still exists as a module-private `hasIndexedDB()` helper, because `doOpen` needs it internally; it is no longer part of the public surface. `lib/utils/swRegistration.ts` no longer exports a same-named helper either — that one went with the orphaned `ServiceWorkerStatus` component.

### Design rule: never throw into a render

Every public method resolves to a safe fallback instead of throwing when IndexedDB is unavailable, blocked, or a request fails:

- `getCachedCars` returns `[]`
- `getCachedCar` returns `null`
- `cacheCars` logs a warning and resolves

`openOfflineDB()` is the one method that rejects — it is the low-level primitive the fallbacks are built on. Before opening it calls a module-private `hasIndexedDB()` probe, which returns `false` when `window.indexedDB` is missing, `null`, or throws on access (which some browsers do when storage is disabled for the origin, and which some throw synchronously during private browsing). In that case the open rejects with `"IndexedDB not available"`.

Supporting design points:

- One shared in-flight open promise, so concurrent callers (React Strict Mode double-mounts, several hooks) never race to create the schema. A *failed* open is not cached, so a later retry can try again.
- `onupgradeneeded` only ever creates what is missing, so re-running an upgrade is safe.
- `db.onversionchange` and `db.onclose` release the handle so another tab can upgrade.

### `no-store` on `/api/*` vs caching in CacheStorage

`next.config.js` serves `/api/:path*` with `Cache-Control: no-store, no-cache, must-revalidate` (next.config.js:86-98). The worker still caches API `GET` responses in CacheStorage. This is intentional, and the two are independent mechanisms:

- The `no-store` header keeps the **browser HTTP cache** from serving them.
- Storing a copy in **CacheStorage** is the only way a read can succeed while offline.

The header does not prevent the worker writing its own copy, and the worker's own copy is not consulted while the network is healthy — `/api/*` is network-first, so online requests always get fresh data.

## App-side car data cache

`lib/utils/carDataCache.ts` is a cache-through read of `/api/tuneforge/cars` (the single source: the endpoint always returns `{ cars, version, updated }`, never a bare array; `extractCars()` accepts either shape for safety). It backs both car-data call sites in `app/tuneforge/page.tsx`.

**Contract** — `fetchCarData(deps?: CarDataDeps): Promise<{ cars, fromCache }>` (carDataCache.ts:137):

- Network first. On a 200 response with a non-empty `cars` array, memoize the result, then **fire-and-forget** write the full list into IndexedDB (`offlineDB.cacheCars`, carDataCache.ts:110-112). The read is **not** awaited on the cache write — a failed write only costs the next offline read.
- On any network failure, a non-ok response, **or an empty `cars` array**, fall back to `offlineDB.getCachedCars()`. A 200 with `[]` is treated as a **failure**, not as "zero cars" (carDataCache.ts:101-104): that is the shape a broken proxy or a truncated build returns, and caching it would wipe a good offline copy.
- If the cache returns a non-empty list, return it with `fromCache: true`.
- If both network and cache fail (or the cache is empty), return `{ cars: [], fromCache: false }` (carDataCache.ts:130).
- Never throws. Every branch resolves to a usable result.

**Why it exists separately from the service worker**: the SW only helps in production, where it is registered. Registration is blocked in development (`NODE_ENV !== 'production'` in `swRegistration.ts:211`), so the SW never intercepts `/api/tuneforge/cars` in dev or in E2E (`playwright.config.ts` runs `npm run dev`). The IndexedDB layer in `carDataCache.ts` is the app-side fallback that works regardless of whether a worker is controlling the page — it is the thing that keeps the car picker and the Gearing Lab honest when the network is down in any environment.

**Two request-reduction details**:

- A 10-minute in-memory memo (`CACHE_TTL_MS = 600000`, carDataCache.ts:38) returns the last resolved list without re-fetching, so rapid open/close of the Gearing Lab and the car picker during a single session do not thundering-herd the endpoint.
- A shared in-flight promise (`inFlight`, carDataCache.ts:72) collapses concurrent calls that arrive before the first read settles — React Strict Mode double-mounts and several `useEffect` triggers are the exact case this covers. The in-flight promise is cleared in `.finally()` (carDataCache.ts:145-147).

**One list, one code path (deliberate)**: the `carCache` store is keyed per car and is written only by the *unfiltered* fetch. `findCar(cars, make, model, year)` (carDataCache.ts:162) derives the make/model answer locally from that single cached list rather than caching a second filtered response. Caching the filtered response too would mean two cache shapes to keep in sync and two failure paths for no gain, and would force two network requests when one suffices.

The cache object used by the tests is injectable via `CarDataDeps` (`fetchImpl`, `cache`, `now`); `resetCarDataCache()` (carDataCache.ts:91) drops the memo and in-flight promise for test isolation.

## Visible degradation

Both car-data call sites report whether they served cached data, so a failed fetch is a user-visible state — not a silent empty. This is the deliberate change to avoid reintroducing: a failed `/api/tuneforge/cars` fetch used to leave the car picker empty and the Gearing Lab without stock ratios with no signal at all.

Both strips are rendered by the shared `DataNoticeStrip` component (`page.tsx:5009`), driven by the `OFFLINE_NOTICE` badge/colour map (`page.tsx:5004`). Badge and colour live in that one map; only the body wording differs per call site.

**Gearing Lab stock-transmission effect (page.tsx:3186-3199, strip at page.tsx:3662-3667)**: `fromCache` from `fetchCarData()` maps to a `stockDataNotice` state that renders a small status strip:

- Blue strip — `stockDataNotice === "cache"` (network failed, cache used): label `OFFLINE`, body "Using cached car data -- stock ratios are from an earlier session, not the live database." (color `#5ec8ff` on a `rgba(0,168,255,0.06)` background)
- Amber strip — `stockDataNotice === "unavailable"` (no cache either): label `LIMITED`, body "Stock ratios unavailable -- edit ratios and final drive manually above." (color `#ffc94d` on a `rgba(255,193,7,0.06)` background)
- No strip — `stockDataNotice === null` (online and a spec was found).

**Car picker (`loadCarDb`, page.tsx:5036 / page.tsx:4347)**: `loadCarDb()` returns `{ cars, fromCache }` and the picker sets `carDbNotice` from it (page.tsx:4344-4353), rendering the same strip above the Make field (page.tsx:4599):

- Blue strip — `carDbNotice === "cache"` (network failed, cache used): label `OFFLINE`, body "Using cached car data -- makes and models are from an earlier session, not the live database."
- Amber strip — `carDbNotice === "unavailable"` (no cache either): label `LIMITED`, body "Car database unavailable -- showing the built-in make and model list only."
- No strip — `carDbNotice === null` (online and the list loaded).

The static `MAKES` / `CAR_DB` fallback is deliberately kept for the `unavailable` case; it is now labelled instead of silent.

## No outbound write queue

There is deliberately **no** write queue, and there are **no** `enqueue` / `getQueue` / `flushQueue` / `removeFromQueue` / `clearQueue` functions. The v1 `queue` object store existed in the old design and is gone.

**Why**: TuneForge's only persistence is `localStorage` (`SaveDrawer` reads/writes `tl_v1_saves`, with zero `fetch` calls). The app's real writes — analytics beacons, palette likes, community share/vote — are fire-and-forget or non-idempotent, and several are already durable on disk. A replay queue here would have no producer and would only add duplicate-submit and out-of-order-vote hazards for zero gain. The worker header in `public/sw.js` states this plainly: "Writes are NOT handled here at all ... there is no `sync` event to service and no client to poke."

A future reader may be tempted to "restore" the queue because the diagnostics wiring looks natural. Do not. If a durable offline write is ever genuinely needed, add it as its own idempotent, explicitly-scoped mechanism rather than reviving a blanket replay queue — `offlineDB.ts`'s own header (offlineDB.ts:8) spells this out.

## No background sync

There is **no** `sync` event listener in `public/sw.js`, and the `SYNC_REQUESTED` message type no longer exists. There is **no** `registration.sync.register('tuneforge-sync')` call anywhere in the app, and `swRegistration.ts` has no code that forwards sync events or posts `SYNC_REQUESTED`.

**Why it was removed**: background sync only makes sense as the trigger for flushing a write queue. Since there is no write queue (see above), the `sync` listener and the `SYNC_REQUESTED` message were dead weight — a listener that could never fire and a message type no client handled. Keeping a "helpfully ready" sync listener is exactly how this document previously misled a reader into believing background sync was an active feature, so it was deleted rather than left half-wired. The same reasoning retired the worker's `message` handler entirely — see "Message passing".

`public/sw.js` registers **no `message` listener at all** and therefore accepts no client messages. The one lifecycle message it *emits* is `VERSION_UPDATE`, on `activate`. See "Message passing" below.

## Testing Offline Mode

### Development (localhost)

**The service worker cannot be enabled in development.** `registerServiceWorker()` returns `null` immediately when `process.env.NODE_ENV !== 'production'` (swRegistration.ts:211), and there is no flag, query parameter, or hostname override that changes this.

Why it is deliberately off:

- A worker that intercepts navigations in dev serves cached HTML and chunks from the previous build, which shadows Next's HMR invalidation and makes the dev server look broken.
- `playwright.config.ts` runs `npm run dev` against `http://localhost:3000` as its `webServer` (`playwright.config.ts:39-44`), and `tests/tuneforge.spec.ts` depends on that server being uncached. `swRegistration.ts` notes that a hostname-based opt-out for local testing is exactly what regressed before — do not add one.
- The dev path also calls `unregisterServiceWorkers()`, which unregisters any worker left behind by an earlier production build so a stale worker cannot intercept navigation requests during a dev or E2E run.

To avoid confusing results, `next.config.js` returns no `headers` at all when `NODE_ENV === 'development'` (next.config.js:41-43), so the `immutable` and `no-store` rules described above are not applied in dev.

**Test offline behaviour against a production build instead:**

```bash
npm run build
npm run start          # serves the production build
```

Then load the app once so the shell precaches, and use DevTools → Network → Offline.

### Production

1. **Verify in DevTools**
   ```
   DevTools → Application → Service Workers
   ```
   Should show:
   - Registration status: "activated and running"
   - Scope: `/`
   - Update status: checked

2. **Check Caches**
   ```
   DevTools → Application → Cache Storage
   ```
   Should see the three current caches, plus the precached shell:
   - `forza-colors-v2`
   - `forza-colors-pages-v2`
   - `forza-colors-data-v2`

   `forza-colors-v2` should contain the `APP_SHELL` entries: `/`, `/tuneforge/`, `/offline.html`, `/manifest.json`, `/icon.svg` (public/sw.js:73).

3. **Test Offline**
   - DevTools → Network → Offline
   - Refresh page
   - Should still load with cached content

4. **Or use the diagnostics page** at `/dev/sw-diagnostics` (linked from `/sitemap`) for registration state, cache listing, and the clear/unregister actions.

## Troubleshooting

### Service Worker Won't Register

**Symptoms**: no `/sw.js` in DevTools → Application → Service Workers, or the diagnostics page reports "Not Registered"

**Causes & Fixes**:

1. **Running against the dev server**
   - This is the most common cause, and it is not a bug. Registration only happens when `NODE_ENV === 'production'` (swRegistration.ts:211).
   - Fix: use `npm run build && npm run start`. See "Testing Offline Mode".

2. **Not a secure context**
   - Service workers require a secure context.
   - Fix: deploy over HTTPS. Note that `http://localhost` and `http://127.0.0.1` **are** treated as secure contexts, so service workers do register and run there; the dev-mode block in cause 1, not this cause, is what keeps the worker off localhost.

3. **Browser doesn't support**
   - Check browser compatibility.
   - Fix: use a modern browser (Chrome, Firefox, Safari 11+, Edge). `isServiceWorkerSupported()` (swRegistration.ts:83) requires the Service Worker API, the Cache Storage API, and a secure context.

4. **Syntax error in sw.js**
   - The worker will not install if there are syntax errors.
   - Check: DevTools → Console. The worker logs every cache write failure, cache miss, and offline fallback with a `[sw]` prefix.

### Cache Issues

**Symptoms**: seeing old content even after deployment

**Causes & Fixes**:

1. **`CACHE_VERSION` was not bumped**
   - Cache names are derived from the constant (`public/sw.js:47-54`), so without a bump the old caches stay current and keep being served.
   - Fix: increment `CACHE_VERSION` in `public/sw.js` and redeploy. The stale caches are deleted on the next `activate`.

2. **Stale cache from an older build**
   - `activate` deletes anything with the `forza-` prefix that is not current (`public/sw.js:376-383`), but only once the new worker actually activates.
   - Fix: `/dev/sw-diagnostics` → "Clear All Caches", or DevTools → Application → Clear site data.

3. **Browser cache conflict**
   - Fix: hard refresh `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac).

4. **Reading a cache name that no longer exists**
   - Older tooling looked for `forza-static-*` / `forza-dynamic-*` / `forza-colors-v1.0.0`. Those names are gone; look for `forza-colors-v<N>`, `forza-colors-pages-v<N>`, `forza-colors-data-v<N>`.

### Offline Page Shows When Should Be Online

**Symptoms**: always seeing `offline.html` even with a connection

**Cause**: this is a *navigation* fallback, not a health check. `handleNavigation()` shows `/offline.html` only when `fetch()` throws for a navigation request **and** no copy of that page is in `forza-colors-pages-v2`. So the page either was never visited successfully, or the network genuinely failed.

**Fix**:
1. DevTools → Network, look at the failing document request and its error.
2. Check `forza-colors-pages-v2` in Cache Storage for the URL — if it is absent, that navigation was never cached.
3. Check the Console for `[sw] offline with no cached page for <url>` (logged in `handleNavigation`, public/sw.js:324).
4. If the app is genuinely online but the worker is serving stale HTML, see "Cache Issues" above.

Note that an API read failing does **not** show `offline.html`. It returns the last good cached copy, or `Response.error()` if nothing was cached. If an API call appears to fail while offline and you expected cached data, check that the endpoint was actually fetched and cached successfully at least once first.

## Monitoring & Analytics

### Offline page reconnect probe

`public/offline.html` contains a `setInterval` that runs **every 5 seconds** and issues (`public/offline.html:115-124`):

```js
fetch('/api/health', { method: 'HEAD', cache: 'no-store' })
  .then(() => window.location.reload())
  .catch(() => {})
```

If the request resolves at all, the page reloads. Because the response status is not inspected, **any** resolved response — including a `503` — triggers the reload, and the reload simply serves the offline page again.

`/api/health` (`app/api/health/route.ts`) exports only `GET`, and it exercises the database:

- `200` with `{ status: 'healthy', latency_ms, database: { connected: true, community_tunes } }`
- `503` with `{ status: 'degraded', database: { connected: false }, error }`

To verify how the `HEAD` request is served, check `app/api/health/route.ts` and the response in the Network tab — the route handler itself only defines `GET`, so whether Next.js derives `HEAD` from it is worth confirming against your Next.js version rather than assuming.

This probe is **not** a general health monitor. It only runs on the offline fallback document, so it tells you nothing while the app is working normally. The route's own doc comment describes its real purposes as Vercel cron cold-start prevention and external uptime monitoring.

### Version Updates

When a new worker installs while an older one is in control:

1. The worker's `install` handler precaches the shell and calls `skipWaiting()`; `activate` deletes stale caches, calls `clients.claim()`, and posts `{ type: 'VERSION_UPDATE', version }` to clients (public/sw.js:351-392).
2. `swRegistration.ts` receives that message in its `attachMessageListener` and re-dispatches it as a `tuneforge:sw-message` window event.
3. It also dispatches `tuneforge:sw-update-available` from the `watchForUpdates` `updatefound` → `installed` path. No client-side call activates the new worker: the worker already called `skipWaiting()` on install, so there is no waiting worker to activate (see "Worker Lifecycle" item 7).

No user-facing update prompt is mounted, and none is needed: `public/sw.js` calls `skipWaiting()` on install and `clients.claim()` on activate, so a new build takes over as soon as it is ready without waiting for tabs to close, and navigations are network-first so a reload always fetches the current deploy. The orphaned component that would have rendered a prompt has been deleted (see Architecture). To check for updates manually, use `/dev/sw-diagnostics` → "Check for Updates".

## Performance Impact

### Size

Measured on disk, not minified:

- `public/sw.js`: ~16.2 KB (16,551 bytes)
- `public/offline.html`: ~3.9 KB (3,943 bytes)
- The worker is served verbatim from `public/` — Next.js does not minify or compress it. If that matters, minify it as an explicit build step; do not assume a bundler already did.

The app shell is downloaded by every user on install: `/`, `/tuneforge/`, `/offline.html`, `/manifest.json`, `/icon.svg`. Keep that list small.

### Runtime overhead

Not measured in this repo. To get real numbers for your build, record in DevTools → Application:

- the time from navigation to "activated and running" on the service worker,
- the per-request overhead of the worker's `fetch` handler (a `cache.match` is typically single-digit milliseconds, but the actual figure depends on payload size and device),
- total bytes in Cache Storage for a returning user.

The previous figures in this document (~50ms registration, ~10MB cache storage per user) were unverified estimates and have been removed rather than restated.

## Security

### What the SW can't do
- Access the DOM (it runs in a separate thread)
- Intercept cross-origin requests (it returns before doing anything)
- Cache non-`GET` requests
- Cache opaque, error, or partial (`206`) responses

### Practices worth keeping
- Only a clean same-origin `200` ever enters CacheStorage, so a poisoned entry cannot be served later.
- `public/sw.js` must stay dependency-free and import nothing from the app; anything sensitive does not belong in it.
- The update prompt, when it is wired up, should be user-triggered rather than a forced reload.
- The offline page's `/api/health` probe uses `cache: 'no-store'` and stores no auth tokens or credentials.
- Do not re-add a `sync` listener or a `queue` store: the worker has no writes to replay, and a half-wired sync handler is a trap for the next reader.

## Message passing

The worker → client direction:

```javascript
navigator.serviceWorker.addEventListener('message', event => {
  if (event.data.type === 'VERSION_UPDATE') {
    console.log('Cache generation:', event.data.version)
  }
})
```

The only worker-posted message today is `VERSION_UPDATE` (on `activate`). There is **no** `SYNC_REQUESTED` message anymore — the `sync` listener and that message type were removed because there is no write queue to flush (see "No background sync").

`swRegistration.ts` wraps this: it re-dispatches every worker message as a `tuneforge:sw-message` window `CustomEvent`, and dispatches `tuneforge:sw-update-available` when an update is found, so UI can subscribe without importing the module. The worker has no write queue to flush, so this is a notification channel only.

The `window.__SW_REGISTERED__` / `window.__SW_UPDATE_AVAILABLE__` globals that older revisions of this document described no longer exist. They were declared in `swRegistration.ts` for the sole benefit of the orphaned `ServiceWorkerStatus` component and were removed with it. Subscribe to the `tuneforge:sw-*` events instead.

### Client → worker: none

`public/sw.js` has **no `message` listener**. There is nothing for a client to post at.

The worker used to answer exactly two commands, and both have been deleted:

- `SKIP_WAITING` — activate a waiting worker immediately.
- `GET_VERSION` — post `VERSION_UPDATE` back to all clients.

They were dead on both ends. Nothing in `app/`, `components/`, `lib/` or `tests/` ever posted either message type, so no call site existed; and neither could have done useful work even if one had:

- `install` calls `await self.skipWaiting()` (public/sw.js:368), so a new worker never lingers in `waiting` and there is never a waiting worker for `SKIP_WAITING` to release.
- Navigations are network-first (`handleNavigation`), so a reload always picks up a new deploy without any prompt — which is what `GET_VERSION` would have been used to check.

The live manual equivalent of what those handlers offered is **`/dev/sw-diagnostics`**, which offers "Check for Updates", "Unregister", and "Clear All Caches".

## Advanced Features

### None

The worker exposes **no** advanced-feature surface: no background-sync API, no periodic sync, no `sync` registration helper, and no push or notification handler.

The `push` handler that used to be documented here has been deleted. It was inherited dead code from an earlier worker and was wrong in two ways: it pointed at **`/logo.svg`** for its icon and badge while `APP_SHELL` precaches **`/icon.svg`**, and **no push subscription exists anywhere in the app**, so nothing could ever trigger it. A handler that names a file the shell never precaches, on behalf of a subscription nothing creates, is a trap for the next reader. If push is ever wanted, add the subscription code and the handler together, and use `/icon.svg`.

The worker still emits exactly one message, `VERSION_UPDATE` on `activate`, and accepts none (see "Message passing").

## Disabling Offline Mode

1. Remove `<ServiceWorkerRegistrar />` from `app/layout.js` (and its import).
2. Increment `CACHE_VERSION` in `public/sw.js` and redeploy, so the next activate deletes the caches.

Removing the registrar alone is not enough: already-installed workers stay registered and keep serving from CacheStorage until they are unregistered. `unregisterServiceWorkers()` in `lib/utils/swRegistration.ts` shows the pattern, and `/dev/sw-diagnostics` → "Unregister" does it manually.

## Related, not part of this layer

Two offline-ish pieces exist in the color dashboard and are **not** part of the service-worker cache described here:

- `hooks/useOfflineStorage.ts` — a `localStorage`-based, encrypted color cache for the color dashboard (`components/dashboard/ColorDashboardClient.tsx`). It has nothing to do with the SW or with car data; it is intentionally out of scope for this document.
- The `online` / `offline` listeners in `components/dashboard/ColorDashboardClient.tsx:126-127` — they only set an `isOnline` flag that drives an `OfflineIndicator` display; they do **not** interact with the service worker and are not wired to car data or the IndexedDB layer.

They are called out once so a reader grepping for "offline" does not mistake them for the SW cache path.

## Further Reading

- [MDN Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Web.dev PWA Guide](https://web.dev/progressive-web-apps/)
- [Workbox Patterns](https://developers.google.com/web/tools/workbox/modules)