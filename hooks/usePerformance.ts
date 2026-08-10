import { useCallback } from 'react'

export const usePerformance = () => {
  const measureAsync = useCallback(async <T>(name: string, fn: () => Promise<T>): Promise<T> => {
    const start = performance.now()
    try {
      const result = await fn()
      const duration = performance.now() - start

      if (process.env.NODE_ENV === 'development') {
      }

      return result
    } catch (error) {
      const duration = performance.now() - start

      if (process.env.NODE_ENV === 'development') {
      }

      throw error
    }
  }, [])

  return { measureAsync }
}
