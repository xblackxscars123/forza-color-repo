// Tire Presets with IndexedDB storage

export interface TirePreset {
  id: string
  name: string
  compound: string
  frontPressure: number
  rearPressure: number
  frontTempTarget: number
  rearTempTarget: number
  notes?: string
  createdAt: number
  updatedAt: number
  carKey?: string
  tuneType?: string
}

interface TirePresetDB extends TirePreset {}

const DB_NAME = 'ForzaTuneDB'
const DB_VERSION = 1
const STORE_NAME = 'tirePresets'

class TirePresetsDB {
  private db: IDBDatabase | null = null
  private initPromise: Promise<void> | null = null

  async init(): Promise<void> {
    if (this.initPromise) return this.initPromise

    this.initPromise = new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB not available'))
        return
      }

      const request = window.indexedDB.open(DB_NAME, DB_VERSION)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }

      request.onupgradeneeded = event => {
        const db = (event.target as IDBOpenDBRequest).result

        if (!db.objectStoreNames.contains(STORE_NAME)) {
          const store = db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: false })
          store.createIndex('name', 'name', { unique: false })
          store.createIndex('carKey', 'carKey', { unique: false })
          store.createIndex('tuneType', 'tuneType', { unique: false })
          store.createIndex('createdAt', 'createdAt', { unique: false })
          store.createIndex('updatedAt', 'updatedAt', { unique: false })
        }
      }
    })

    return this.initPromise
  }

  private async ensureDB(): Promise<IDBDatabase> {
    if (!this.db) await this.init()
    return this.db!
  }

  private transaction(mode: IDBTransactionMode): IDBObjectStore {
    const tx = this.db!.transaction([STORE_NAME], mode)
    return tx.objectStore(STORE_NAME)
  }

  private toPreset(dbPreset: TirePresetDB): TirePreset {
    return {
      id: dbPreset.id,
      name: dbPreset.name,
      compound: dbPreset.compound,
      frontPressure: dbPreset.frontPressure,
      rearPressure: dbPreset.rearPressure,
      frontTempTarget: dbPreset.frontTempTarget,
      rearTempTarget: dbPreset.rearTempTarget,
      notes: dbPreset.notes,
      createdAt: dbPreset.createdAt,
      updatedAt: dbPreset.updatedAt,
      carKey: dbPreset.carKey,
      tuneType: dbPreset.tuneType,
    }
  }

  async getAllPresets(): Promise<TirePreset[]> {
    try {
      await this.ensureDB()
      const store = this.transaction('readonly')
      const request = store.getAll()

      return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result.map(this.toPreset))
        request.onerror = () => reject(request.error)
      })
    } catch {
      return this.getFallbackPresets()
    }
  }

  async getPreset(id: string): Promise<TirePreset | null> {
    try {
      await this.ensureDB()
      const store = this.transaction('readonly')
      const request = store.get(id)

      return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result ? this.toPreset(request.result) : null)
        request.onerror = () => reject(request.error)
      })
    } catch {
      const fallbacks = this.getFallbackPresets()
      return fallbacks.find(p => p.id === id) || null
    }
  }

  async createPreset(preset: Omit<TirePreset, 'id' | 'createdAt' | 'updatedAt'>): Promise<TirePreset> {
    try {
      await this.ensureDB()
      const now = Date.now()
      const id = crypto.randomUUID()
      const newPreset: TirePresetDB = {
        ...preset,
        id,
        createdAt: now,
        updatedAt: now,
      }

      const store = this.transaction('readwrite')
      store.add(newPreset)

      return new Promise((resolve, reject) => {
        store.transaction.oncomplete = () => resolve(this.toPreset(newPreset))
        store.transaction.onerror = () => reject(store.transaction.error)
      })
    } catch {
      throw new Error('Failed to create preset')
    }
  }

  async updatePreset(id: string, updates: Partial<Omit<TirePreset, 'id' | 'createdAt'>>): Promise<TirePreset> {
    try {
      await this.ensureDB()
      const store = this.transaction('readwrite')
      const getRequest = store.get(id)

      return new Promise((resolve, reject) => {
        getRequest.onsuccess = () => {
          const existing = getRequest.result
          if (!existing) {
            reject(new Error('Preset not found'))
            return
          }

          const updated: TirePresetDB = {
            ...existing,
            ...updates,
            updatedAt: Date.now(),
          }

          store.put(updated)
          store.transaction.oncomplete = () => resolve(this.toPreset(updated))
          store.transaction.onerror = () => reject(store.transaction.error)
        }
        getRequest.onerror = () => reject(getRequest.error)
      })
    } catch {
      throw new Error('Failed to update preset')
    }
  }

  async deletePreset(id: string): Promise<void> {
    try {
      await this.ensureDB()
      const store = this.transaction('readwrite')
      store.delete(id)

      return new Promise((resolve, reject) => {
        store.transaction.oncomplete = () => resolve()
        store.transaction.onerror = () => reject(store.transaction.error)
      })
    } catch {
      throw new Error('Failed to delete preset')
    }
  }

  async getPresetsForCar(carKey: string): Promise<TirePreset[]> {
    try {
      await this.ensureDB()
      const store = this.transaction('readonly')
      const index = store.index('carKey')
      const request = index.getAll(carKey)

      return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result.map(this.toPreset))
        request.onerror = () => reject(request.error)
      })
    } catch {
      const all = await this.getAllPresets()
      return all.filter(p => p.carKey === carKey)
    }
  }

  async getPresetsForTuneType(tuneType: string): Promise<TirePreset[]> {
    try {
      await this.ensureDB()
      const store = this.transaction('readonly')
      const index = store.index('tuneType')
      const request = index.getAll(tuneType)

      return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result.map(this.toPreset))
        request.onerror = () => reject(request.error)
      })
    } catch {
      const all = await this.getAllPresets()
      return all.filter(p => p.tuneType === tuneType)
    }
  }

  private getFallbackPresets(): TirePreset[] {
    const now = Date.now()
    return DEFAULT_PRESETS.map((p, i) => ({ ...p, id: `default-${i}`, createdAt: now, updatedAt: now }))
  }

  private presetKey(name: string, compound: string): string {
    return `${(name || '').trim().toLowerCase()}|${(compound || '').trim().toLowerCase()}`
  }

  // Seeding runs inside one readwrite transaction so repeated calls (React
  // StrictMode mounts the hook twice) cannot insert the defaults twice, and
  // any duplicates written by an earlier build are collapsed on the next load.
  async initializeDefaults(): Promise<void> {
    try {
      await this.ensureDB()
      const store = this.transaction('readwrite')

      return new Promise((resolve, reject) => {
        const read = store.getAll()

        read.onsuccess = () => {
          const rows = read.result as TirePresetDB[]
          const byKey = new Map<string, TirePresetDB[]>()
          for (const row of rows) {
            const key = this.presetKey(row.name, row.compound)
            const list = byKey.get(key)
            if (list) list.push(row)
            else byKey.set(key, [row])
          }

          const now = Date.now()
          for (const preset of DEFAULT_PRESETS) {
            const key = this.presetKey(preset.name, preset.compound)
            const found = byKey.get(key) || []
            if (found.length === 0) {
              store.add({ ...preset, id: crypto.randomUUID(), createdAt: now, updatedAt: now })
              continue
            }
            found.sort((a, b) => (a.createdAt - b.createdAt) || a.id.localeCompare(b.id))
            for (const extra of found.slice(1)) store.delete(extra.id)
          }

          store.transaction.oncomplete = () => resolve()
          store.transaction.onerror = () => reject(store.transaction.error)
        }

        read.onerror = () => reject(read.error)
      })
    } catch {
      // Silently fail - defaults will be used from memory
    }
  }
}

const db = new TirePresetsDB()

const DEFAULT_PRESETS: Omit<TirePreset, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Track',
    compound: 'Sport',
    frontPressure: 32,
    rearPressure: 32,
    frontTempTarget: 90,
    rearTempTarget: 90,
    notes: 'Balanced track setup for circuit racing',
    tuneType: 'Race',
  },
  {
    name: 'Drift',
    compound: 'Drift',
    frontPressure: 34,
    rearPressure: 28,
    frontTempTarget: 95,
    rearTempTarget: 85,
    notes: 'Lower rear pressure for predictable slide initiation',
    tuneType: 'Drift',
  },
  {
    name: 'Drag',
    compound: 'Drag',
    frontPressure: 28,
    rearPressure: 22,
    frontTempTarget: 85,
    rearTempTarget: 80,
    notes: 'Low rear pressure for maximum launch traction',
    tuneType: 'Drag',
  },
  {
    name: 'Wet',
    compound: 'Rain',
    frontPressure: 28,
    rearPressure: 28,
    frontTempTarget: 75,
    rearTempTarget: 75,
    notes: 'Lower pressures for larger contact patch on wet surfaces',
    tuneType: 'Rain',
  },
  {
    name: 'Rally',
    compound: 'Rally',
    frontPressure: 30,
    rearPressure: 30,
    frontTempTarget: 80,
    rearTempTarget: 80,
    notes: 'Balanced pressures for mixed loose surfaces',
    tuneType: 'Rally',
  },
  {
    name: 'Off-road',
    compound: 'Offroad',
    frontPressure: 26,
    rearPressure: 26,
    frontTempTarget: 70,
    rearTempTarget: 70,
    notes: 'Very low pressures for maximum flotation on sand/mud',
    tuneType: 'Rally',
  },
]

export async function getAllPresets(): Promise<TirePreset[]> {
  return db.getAllPresets()
}

export async function getPreset(id: string): Promise<TirePreset | null> {
  return db.getPreset(id)
}

export async function createPreset(preset: Omit<TirePreset, 'id' | 'createdAt' | 'updatedAt'>): Promise<TirePreset> {
  return db.createPreset(preset)
}

export async function updatePreset(id: string, updates: Partial<Omit<TirePreset, 'id' | 'createdAt'>>): Promise<TirePreset> {
  return db.updatePreset(id, updates)
}

export async function deletePreset(id: string): Promise<void> {
  return db.deletePreset(id)
}

export async function getPresetsForCar(carKey: string): Promise<TirePreset[]> {
  return db.getPresetsForCar(carKey)
}

export async function getPresetsForTuneType(tuneType: string): Promise<TirePreset[]> {
  return db.getPresetsForTuneType(tuneType)
}

export async function initializeTirePresets(): Promise<void> {
  return db.initializeDefaults()
}
