/**
 * carDataCache.ts - cache-through reads of the TuneForge car database.
 *
 * `/api/tuneforge/cars` is the only source of real car data (weight, drivetrain,
 * PI, final drive, gear ratios, transmission blob). Two places in
 * `app/tuneforge/page.tsx` need it:
 *
 *   1. `loadCarDb()` - the unfiltered list behind the car picker.
 *   2. The stock-transmission effect behind the Gearing Lab's "Reset to Stock".
 *
 * Both used to fail silently into an empty or quietly degraded result. This
 * module makes the read cache-through instead: network first, `offlineDB`'s
 * `carCache` on failure, empty array only when neither answers. It reports
 * which of the two it used so the UI can show a degraded state rather than
 * pretend the fetch succeeded.
 *
 * One list, one code path (deliberate):
 *   The IndexedDB `carCache` is keyed per car, and the only thing that ever
 *   writes to it is the *unfiltered* fetch. So this module always reads and
 *   writes the full list, and the make/model answer is derived locally with
 *   `findCar` instead of being a second cache entry. That keeps a single
 *   network request, a single cache write and a single fallback rule; the
 *   alternative - also caching the filtered make/model response - would mean
 *   two cache shapes to keep in sync and two failure paths for no gain.
 *
 * Never throws: every failure path resolves to a usable result.
 */

import offlineDB from './offlineDB'
import { logger } from './logger'

const log = logger.child({ module: 'carDataCache' })

/** Unfiltered endpoint. Filtering happens client-side via `findCar`. */
export const CARS_ENDPOINT = '/api/tuneforge/cars'

/** How long a resolved list is reused before a fresh read is attempted. */
const CACHE_TTL_MS = 10 * 60 * 1000

/** The slice of `offlineDB` this module depends on. Injected for testing. */
export interface CarCacheLike {
  cacheCars(cars: any[]): Promise<void>
  getCachedCars(): Promise<any[]>
}

export interface CarDataResult {
  /** Raw API car records, or `[]` when neither network nor cache answered. */
  cars: any[]
  /** True when the network failed and these came from the offline cache. */
  fromCache: boolean
}

export interface CarDataDeps {
  fetchImpl?: typeof fetch
  cache?: CarCacheLike
  now?: () => number
}

interface ResolvedDeps {
  fetchImpl: typeof fetch
  cache: CarCacheLike
  now: () => number
}

interface CacheEntry {
  cars: any[]
  at: number
  fromCache: boolean
}

let entry: CacheEntry | null = null
let inFlight: Promise<CarDataResult> | null = null

function extractCars(payload: unknown): any[] {
  if (Array.isArray(payload)) return payload
  const cars = (payload as { cars?: unknown } | null)?.cars
  return Array.isArray(cars) ? cars : []
}

function resolve(deps: CarDataDeps): ResolvedDeps {
  return {
    fetchImpl:
      deps.fetchImpl ??
      ((input: RequestInfo | URL, init?: RequestInit) => fetch(input, init)),
    cache: deps.cache ?? (offlineDB as unknown as CarCacheLike),
    now: deps.now ?? (() => Date.now()),
  }
}

/** Drop the memoised list. Exported for tests; not used by the app. */
export function resetCarDataCache(): void {
  entry = null
  inFlight = null
}

async function load(resolved: ResolvedDeps): Promise<CarDataResult> {
  try {
    const res = await resolved.fetchImpl(CARS_ENDPOINT)
    if (!res.ok) throw new Error(`cars API ${res.status}`)
    const cars = extractCars(await res.json())
    // An empty list counts as a failure, not as "there are no cars": it is the
    // shape a broken proxy or a truncated build returns, and caching it would
    // wipe out a perfectly good offline copy.
    if (cars.length === 0) throw new Error('cars API returned no cars')

    entry = { cars, at: resolved.now(), fromCache: false }

    // Fire and forget: the read must not wait on IndexedDB, and a failed write
    // only costs us the next offline read.
    void Promise.resolve(resolved.cache.cacheCars(cars)).catch(error => {
      log.warn('Failed to write the car list to the offline cache', error)
    })

    return { cars, fromCache: false }
  } catch (networkError) {
    log.warn('Car list fetch failed, falling back to the offline cache', networkError)
  }

  try {
    const cars = await resolved.cache.getCachedCars()
    if (cars.length > 0) {
      entry = { cars, at: resolved.now(), fromCache: true }
      return { cars, fromCache: true }
    }
    log.warn('Offline car cache is empty, no car data available')
  } catch (cacheError) {
    log.warn('Offline car cache read failed', cacheError)
  }

  return { cars: [], fromCache: false }
}

/**
 * Read the car database, preferring the network and falling back to the
 * offline cache. Concurrent callers share one in-flight read.
 */
export async function fetchCarData(deps: CarDataDeps = {}): Promise<CarDataResult> {
  const resolved = resolve(deps)

  if (entry && resolved.now() - entry.at < CACHE_TTL_MS) {
    return { cars: entry.cars, fromCache: entry.fromCache }
  }
  if (inFlight) return inFlight

  inFlight = load(resolved).finally(() => {
    inFlight = null
  })
  return inFlight
}

function norm(value: unknown): string {
  return String(value ?? '')
    .trim()
    .toLowerCase()
}

/**
 * Pick one car out of a list by make/model, preferring an exact year match and
 * otherwise taking the first match. Mirrors the server's own `make`/`model`
 * filtering, but case- and whitespace-insensitive.
 */
export function findCar(cars: any[], make: unknown, model: unknown, year?: unknown): any | null {
  if (!Array.isArray(cars) || cars.length === 0) return null

  const wantMake = norm(make)
  const wantModel = norm(model)
  if (!wantMake || !wantModel) return null

  const matches = cars.filter(
    car => norm(car?.make ?? car?.manufacturer) === wantMake && norm(car?.model) === wantModel,
  )
  if (matches.length === 0) return null

  const wantYear = norm(year)
  if (wantYear) {
    const byYear = matches.find(car => norm(car?.year) === wantYear)
    if (byYear) return byYear
  }
  return matches[0]
}