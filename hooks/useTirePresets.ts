'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  TirePreset,
  getAllPresets,
  getPreset,
  createPreset,
  updatePreset,
  deletePreset,
  getPresetsForCar,
  getPresetsForTuneType,
  initializeTirePresets,
} from '../lib/utils/tirePresets'

export interface UseTirePresetsReturn {
  presets: TirePreset[]
  loading: boolean
  error: string | null
  loadPresets: () => Promise<void>
  createPreset: (preset: Omit<TirePreset, 'id' | 'createdAt' | 'updatedAt'>) => Promise<TirePreset | null>
  updatePreset: (id: string, updates: Partial<Omit<TirePreset, 'id' | 'createdAt'>>) => Promise<TirePreset | null>
  deletePreset: (id: string) => Promise<boolean>
  getPresetsForCar: (carKey: string) => Promise<TirePreset[]>
  getPresetsForTuneType: (tuneType: string) => Promise<TirePreset[]>
}

/**
 * React hook for managing tire presets stored in IndexedDB.
 *
 * Auto-initializes default presets on mount and exposes CRUD operations
 * plus car/tune-type filtered queries.
 */
export function useTirePresets(): UseTirePresetsReturn {
  const [presets, setPresets] = useState<TirePreset[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadPresets = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getAllPresets()
      setPresets(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load presets')
    } finally {
      setLoading(false)
    }
  }, [])

  const handleCreatePreset = useCallback(
    async (preset: Omit<TirePreset, 'id' | 'createdAt' | 'updatedAt'>): Promise<TirePreset | null> => {
      try {
        setError(null)
        const created = await createPreset(preset)
        setPresets(prev => [...prev, created])
        return created
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to create preset')
        return null
      }
    },
    []
  )

  const handleUpdatePreset = useCallback(
    async (id: string, updates: Partial<Omit<TirePreset, 'id' | 'createdAt'>>): Promise<TirePreset | null> => {
      try {
        setError(null)
        const updated = await updatePreset(id, updates)
        setPresets(prev => prev.map(p => (p.id === id ? updated : p)))
        return updated
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update preset')
        return null
      }
    },
    []
  )

  const handleDeletePreset = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        setError(null)
        await deletePreset(id)
        setPresets(prev => prev.filter(p => p.id !== id))
        return true
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete preset')
        return false
      }
    },
    []
  )

  const handleGetPresetsForCar = useCallback(
    async (carKey: string): Promise<TirePreset[]> => {
      try {
        setError(null)
        return await getPresetsForCar(carKey)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load presets for car')
        return []
      }
    },
    []
  )

  const handleGetPresetsForTuneType = useCallback(
    async (tuneType: string): Promise<TirePreset[]> => {
      try {
        setError(null)
        return await getPresetsForTuneType(tuneType)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load presets for tune type')
        return []
      }
    },
    []
  )

  // Auto-initialize defaults and load presets on mount.
  useEffect(() => {
    let cancelled = false

    const init = async () => {
      try {
        await initializeTirePresets()
      } catch {
        // Defaults may already exist or IndexedDB unavailable — non-fatal.
      }
      if (cancelled) return
      await loadPresets()
    }

    init()

    return () => {
      cancelled = true
    }
  }, [loadPresets])

  return {
    presets,
    loading,
    error,
    loadPresets,
    createPreset: handleCreatePreset,
    updatePreset: handleUpdatePreset,
    deletePreset: handleDeletePreset,
    getPresetsForCar: handleGetPresetsForCar,
    getPresetsForTuneType: handleGetPresetsForTuneType,
  }
}

export default useTirePresets
