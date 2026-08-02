import { useState, useEffect, useCallback } from 'react'
import { getEncryptionKey, encryptData, decryptData } from '@/lib/utils/encryption'

interface OfflineStorageState {
  isOnline: boolean
  cacheSize: number
  lastUpdated: string | null
  isLoading: boolean
  error: string | null
  encryptionKey: CryptoKey | null
}

export function useOfflineStorage() {
  const [state, setState] = useState<OfflineStorageState>({
    isOnline: typeof navigator !== 'undefined' ? navigator.onLine : true,
    cacheSize: 0,
    lastUpdated: null,
    isLoading: false,
    error: null,
    encryptionKey: null,
  })

  // Initialise encryption key once (client-side derivation — no server round-trip)
  useEffect(() => {
    let cancelled = false
    getEncryptionKey()
      .then(key => {
        if (!cancelled) setState(prev => ({ ...prev, encryptionKey: key }))
      })
      .catch(() => {
        if (!cancelled) setState(prev => ({ ...prev, error: 'Encryption unavailable' }))
      })
    return () => {
      cancelled = true
    }
  }, [])

  const encrypt = useCallback(
    async (data: unknown): Promise<string | null> => {
      if (!state.encryptionKey) return null
      try {
        return await encryptData(data)
      } catch {
        return null
      }
    },
    [state.encryptionKey]
  )

  const decrypt = useCallback(
    async (payload: string): Promise<unknown> => {
      if (!state.encryptionKey) return null
      return decryptData<unknown>(payload)
    },
    [state.encryptionKey]
  )

  const cacheColors = useCallback(
    async (colors: unknown[]) => {
      setState(prev => ({ ...prev, isLoading: true, error: null }))
      try {
        const encrypted = await encrypt(colors)
        if (encrypted) {
          localStorage.setItem('forza-offline-colors', encrypted)
          setState(prev => ({
            ...prev,
            isLoading: false,
            cacheSize: colors.length,
            lastUpdated: new Date().toISOString(),
          }))
        } else {
          throw new Error('Encryption unavailable')
        }
      } catch (error) {
        setState(prev => ({
          ...prev,
          isLoading: false,
          error: error instanceof Error ? error.message : 'Caching failed',
        }))
      }
    },
    [encrypt]
  )

  const getOfflineColors = useCallback(async (): Promise<unknown[]> => {
    try {
      const payload = localStorage.getItem('forza-offline-colors')
      if (!payload) return []
      const result = await decrypt(payload)
      return Array.isArray(result) ? result : []
    } catch {
      return []
    }
  }, [decrypt])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const handleOnline = () => setState(prev => ({ ...prev, isOnline: true }))
    const handleOffline = () => setState(prev => ({ ...prev, isOnline: false }))
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  return {
    ...state,
    cacheColors,
    getOfflineColors,
  }
}
