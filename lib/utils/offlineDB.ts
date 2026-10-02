// TuneForge offline read cache (plan 3.10 - Offline-First Caching)
//
// One versioned IndexedDB database caches what TuneForge needs to READ without
// a network: the car database, and nothing else.
//
// This is a read cache only, and it is deliberately the whole story. TuneForge
// persistence is localStorage (`tl_v1_saves`, via SaveDrawer) - not IndexedDB
// and not a network call - so there is deliberately NO outbound write queue
// here. The writes that do exist (analytics beacons, palette likes, transition
// votes, community share/vote) are fire-and-forget or user-initiated with their
// own failure toasts, and several are non-idempotent or already durable on
// disk, so a replay queue would add duplicate-submit and out-of-order hazards
// that do not exist today. If a durable offline write is ever genuinely needed,
// add it as its own idempotent, explicitly-scoped mechanism rather than
// reviving a blanket replay queue.
//
// Design rules, in order of importance:
//   1. Never throw into a render. Every public method resolves to a safe
//      fallback when IndexedDB is missing, blocked (private browsing /
//      storage disabled), or a request fails.
//   2. One shared in-flight open promise, so concurrent callers (React Strict
//      Mode double-mounts, several hooks) never race to create the schema.
//   3. `onupgradeneeded` is idempotent: it creates what is missing and deletes
//      what is retired, both guarded, so re-running an upgrade is safe.
//
// Schema history
// --------------
// v1  carCache, plus a `queue` store for a planned offline write queue that was
//     never built. Nothing ever read or wrote it.
// v2  added `tunes` and `communityTunes`, for planned persistence that was never
//     wired up. TuneForge saves tunes to localStorage (`tl_v1_saves`, via
//     SaveDrawer), not IndexedDB. Existing v1 databases kept an inert `queue`
//     store, because "create what is missing" never removes anything.
// v3  CURRENT. Drops `queue`, `tunes` and `communityTunes`; `carCache` is the
//     only store.
//
// Why v3 is a safe destructive change: none of the three retired stores can
// hold real user data. No production code path has ever written them -
// `lib/utils/carDataCache.ts` is the sole consumer of this module and only ever
// touches `carCache` (`cacheCars` / `getCachedCars`). The stores were created
// empty and stayed empty. Removing them therefore discards no user data, and it
// does not silently strand a stale `queue` store in long-lived profiles.
//
// A version bump is required for this: dropping a store from the schema constant
// alone does NOT remove it from a database that already exists. IndexedDB only
// runs `deleteObjectStore` inside `onupgradeneeded` at a *new* version, so the
// deletion below is guarded by `objectStoreNames.contains(...)` - an unguarded
// call throws NotFoundError on a database that never had the store.

import { logger } from "./logger";

const DB_NAME = "TuneForgeOfflineDB";
// Schema: carCache (keyPath "key"), nothing else. See the schema history in the
// header for why v3 deletes the v1 `queue` store and the v2 `tunes` /
// `communityTunes` stores rather than leaving them inert.
const DB_VERSION = 3;

const STORE_CARS = "carCache";

/** Stores removed by v3, deleted on upgrade if present. Never re-created. */
const RETIRED_STORES: readonly string[] = ["queue", "tunes", "communityTunes"];

const INDEX_CAR_KEY = "key";

/** A car record cached from public/tuneforge-cars.json or /api/tuneforge/cars. */
export interface CarCacheRecord {
  key: string;
  car: any;
  fetchedAt: number;
}

const log = logger.child({ module: "offlineDB" });

function now(): number {
  return Date.now();
}

/** Stable cache key for a car entry. */
export function carKey(make: string, model: string, year: string): string {
  return [
    String(make ?? "").trim().toLowerCase(),
    String(model ?? "").trim().toLowerCase(),
    String(year ?? "").trim().toLowerCase(),
  ].join("|");
}

function describe(error: unknown): string {
  if (error instanceof Error) return error.message;
  return String(error);
}

/** Promise wrapper around an IDBRequest. */
function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
  });
}

/**
 * True when this environment can talk to IndexedDB at all. Private to this
 * module: nothing outside `openOfflineDB` needs it, so it is not re-exported.
 */
function hasIndexedDB(): boolean {
  try {
    return typeof window !== "undefined" && typeof window.indexedDB !== "undefined" && window.indexedDB !== null;
  } catch {
    // Some browsers throw on merely touching window.indexedDB when storage
    // is disabled for the origin.
    return false;
  }
}

class OfflineDB {
  private db: IDBDatabase | null = null;
  private openPromise: Promise<IDBDatabase> | null = null;

  /**
   * Idempotent open. Concurrent callers share one in-flight promise; a failed
   * open is not cached, so a later call (after storage is re-enabled, or on a
   * later retry) can try again.
   */
  async openOfflineDB(): Promise<IDBDatabase> {
    if (this.db) return this.db;
    if (this.openPromise) return this.openPromise;

    const pending = this.doOpen();
    this.openPromise = pending;

    try {
      return await pending;
    } catch (error) {
      if (this.openPromise === pending) this.openPromise = null;
      throw error;
    }
  }

  private doOpen(): Promise<IDBDatabase> {
    return new Promise<IDBDatabase>((resolve, reject) => {
      if (!hasIndexedDB()) {
        reject(new Error("IndexedDB not available"));
        return;
      }

      let request: IDBOpenDBRequest;
      try {
        request = window.indexedDB.open(DB_NAME, DB_VERSION);
      } catch (error) {
        // Private browsing in some engines throws synchronously.
        reject(error instanceof Error ? error : new Error(String(error)));
        return;
      }

      request.onerror = () => reject(request.error ?? new Error("IndexedDB open failed"));
      request.onblocked = () => reject(new Error("IndexedDB open blocked by another connection"));
      request.onsuccess = () => {
        const db = request.result;

        // Another tab upgrading the schema: let go so it can proceed.
        db.onversionchange = () => {
          db.close();
          this.db = null;
          this.openPromise = null;
        };
        db.onclose = () => {
          this.db = null;
          this.openPromise = null;
        };

        this.db = db;
        resolve(db);
      };

      request.onupgradeneeded = event => {
        const db = (event.target as IDBOpenDBRequest).result;

        try {
          if (!db.objectStoreNames.contains(STORE_CARS)) {
            const store = db.createObjectStore(STORE_CARS, { keyPath: "key" });
            store.createIndex(INDEX_CAR_KEY, "key", { unique: true });
          }

          // deleteObjectStore throws NotFoundError on a store that is not
          // there, so every call is guarded. A fresh database reaches this
          // branch with none of these stores and deletes nothing.
          for (const name of RETIRED_STORES) {
            if (db.objectStoreNames.contains(name)) {
              db.deleteObjectStore(name);
              log.info(`Deleted retired object store "${name}"`);
            }
          }
        } catch (error) {
          log.error("Failed to apply offline schema upgrade", error);
        }
      };
    });
  }

  /* ------------------------------------------------------------------ */
  /* Low-level helpers. Each one swallows storage errors and falls back.  */
  /* ------------------------------------------------------------------ */

  private async store(name: string, mode: IDBTransactionMode): Promise<IDBObjectStore> {
    const db = await this.openOfflineDB();
    return db.transaction([name], mode).objectStore(name);
  }

  private async readAll<T>(name: string): Promise<T[]> {
    try {
      const store = await this.store(name, "readonly");
      const rows = await requestToPromise<T[]>(store.getAll());
      return Array.isArray(rows) ? rows : [];
    } catch (error) {
      log.warn(`Read failed on ${name}: ${describe(error)}`);
      return [];
    }
  }

  private async readOne<T>(name: string, key: IDBValidKey): Promise<T | null> {
    try {
      const store = await this.store(name, "readonly");
      const row = await requestToPromise<T | undefined>(store.get(key));
      return row ?? null;
    } catch (error) {
      log.warn(`Read failed on ${name}: ${describe(error)}`);
      return null;
    }
  }

  /* ------------------------------------------------------------------ */
  /* carCache                                                            */
  /* ------------------------------------------------------------------ */

  async cacheCars(cars: any[]): Promise<void> {
    if (!Array.isArray(cars) || cars.length === 0) return;

    try {
      const db = await this.openOfflineDB();
      const tx = db.transaction([STORE_CARS], "readwrite");
      const store = tx.objectStore(STORE_CARS);
      const fetchedAt = now();
      let queued = 0;

      for (const car of cars) {
        if (!car || typeof car !== "object") continue;
        const record: CarCacheRecord = {
          key: carKey(car.make, car.model, car.year),
          car,
          fetchedAt,
        };
        store.put(record);
        queued += 1;
      }

      if (queued === 0) return;

      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error("carCache transaction failed"));
        tx.onabort = () => reject(tx.error ?? new Error("carCache transaction aborted"));
      });
    } catch (error) {
      log.warn(`cacheCars failed: ${describe(error)}`);
    }
  }

  async getCachedCars(): Promise<any[]> {
    const rows = await this.readAll<CarCacheRecord>(STORE_CARS);
    return rows.map(row => row?.car).filter(car => car !== undefined && car !== null);
  }

  async getCachedCar(make: string, model: string, year: string): Promise<any | null> {
    const row = await this.readOne<CarCacheRecord>(STORE_CARS, carKey(make, model, year));
    return row?.car ?? null;
  }
}

const offlineDB = new OfflineDB();

const api = {
  openOfflineDB: (): Promise<IDBDatabase> => offlineDB.openOfflineDB(),
  cacheCars: (cars: any[]): Promise<void> => offlineDB.cacheCars(cars),
  getCachedCars: (): Promise<any[]> => offlineDB.getCachedCars(),
  getCachedCar: (make: string, model: string, year: string): Promise<any | null> =>
    offlineDB.getCachedCar(make, model, year),
};

export default api;