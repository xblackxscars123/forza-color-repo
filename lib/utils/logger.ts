/**
 * logger.ts — simple production-safe logger
 */

const isDev = process.env.NODE_ENV === 'development'

export const logger = {
  log: (...args: any[]) => {
    if (isDev) {
      // eslint-disable-next-line no-console
    }
  },
  error: (...args: any[]) => {
     
    // Optional: Send to error tracking service like Sentry or Axiom
  },
  warn: (...args: any[]) => {
    if (isDev) {
       
    }
  },
  info: (...args: any[]) => {
    if (isDev) {
      // eslint-disable-next-line no-console
      console.info(...args)
    }
  }
}
