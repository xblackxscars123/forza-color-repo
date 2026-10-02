'use client'

/**
 * swRegistration.ts - client-side registration for the TuneForge service worker.
 *
 * The worker itself lives at `public/sw.js` and is served verbatim. This module
 * is the only place that knows about the `/sw.js` URL and the registration
 * lifecycle, so there is exactly one thing to change when the path moves.
 *
 * Rules this module follows, in order of importance:
 *
 *  1. Never registers outside production. `npm run dev` backs the Playwright
 *     suite (playwright.config.ts runs `npm run dev` against
 *     http://localhost:3000). A worker that intercepts navigations there would
 *     make E2E runs non-deterministic and would shadow Next's own HMR
 *     invalidation. This guard is what keeps `tests/tuneforge.spec.ts` green -
 *     do not add a hostname-based opt-out for local testing, that is exactly
 *     what regressed before.
 *  2. Never throws. Registration is a progressive enhancement; every failure
 *     path ends in a logger call and a `null` return.
 *  3. Never blocks page load. Nothing here is awaited during render.
 *
 * On updates: `public/sw.js` calls `self.skipWaiting()` in its `install` handler
 * and `self.clients.claim()` in `activate`, so a new worker never lingers in the
 * `waiting` state and takes over as soon as it is ready. There is therefore no
 * "close every tab" hazard, and nothing on the client side has to activate a
 * waiting worker: this module used to export `applyServiceWorkerUpdate()` for
 * exactly that, but it posted a `SKIP_WAITING` message that the worker can never
 * need. Navigations are also network-first (sw.js `handleNavigation`), so a
 * reload always picks up a new deploy. The `tuneforge:sw-*` events below remain
 * as a notification channel for anything that wants to react to a new version;
 * there is deliberately no user-facing update prompt mounted in the app.
 */

import { useEffect } from 'react'

import { logger } from '@/lib/utils/logger'
import { siteConfig } from '@/lib/config/site'

/** Path of the worker, relative to the app origin. */
const SERVICE_WORKER_PATH = '/sw.js'

/** Scope the worker controls. The whole app. */
const SERVICE_WORKER_SCOPE = '/'

/**
 * Window events re-dispatched from messages the worker posts to clients, so UI
 * can subscribe without importing this module.
 *
 *   tuneforge:sw-update-available  { registration }
 *   tuneforge:sw-message           the raw worker message, e.g.
 *                                  { type: 'VERSION_UPDATE', version }. The worker
 *                                  has no write queue to flush, so this is a
 *                                  notification channel only.
 */
export const SW_UPDATE_EVENT = 'tuneforge:sw-update-available'
export const SW_MESSAGE_EVENT = 'tuneforge:sw-message'

export interface ServiceWorkerOptions {
  /** A new worker finished installing while another was already in control. */
  // eslint-disable-next-line no-unused-vars
  onUpdateAvailable?: (registration: ServiceWorkerRegistration) => void
  /** Any message the worker posts to clients, e.g. VERSION_UPDATE. */
  // eslint-disable-next-line no-unused-vars
  onMessage?: (data: ServiceWorkerMessage) => void
}

export interface ServiceWorkerMessage {
  type: string
  version?: string
  tag?: string
  at?: number
  [key: string]: unknown
}

/** Guards against attaching the message listener more than once per page. */
let messageListenerAttached = false

/**
 * True when this browser can run the offline layer at all: the Service Worker
 * API, the Cache Storage API, and a secure context.
 */
export function isServiceWorkerSupported(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false
  if (!('serviceWorker' in navigator)) return false
  if (!('caches' in window)) return false

  // Workers require a secure context. Older browsers do not expose the
  // property at all, so only reject an explicit `false`.
  if (typeof window.isSecureContext === 'boolean' && !window.isSecureContext) return false

  return true
}

/**
 * Absolute URL of the worker, from the centralised site config rather than a
 * hardcoded host.
 *
 * A service worker script must be same-origin with the page, so if the
 * configured app URL points somewhere else (preview deploys, staging) we fall
 * back to the relative path, which is always same-origin.
 */
function resolveServiceWorkerUrl(): string {
  try {
    if (typeof window !== 'undefined') {
      const configured = new URL(siteConfig.appUrl)
      if (configured.origin === window.location.origin) {
        return new URL(SERVICE_WORKER_PATH, configured).toString()
      }
      logger.debug('Site config origin differs from page origin, using relative worker URL', {
        configured: configured.origin,
        page: window.location.origin,
      })
    }
  } catch (error) {
    logger.debug('Could not build worker URL from site config, using relative path', error)
  }
  return SERVICE_WORKER_PATH
}

function dispatchWindowEvent(name: string, detail: unknown): void {
  try {
    window.dispatchEvent(new CustomEvent(name, { detail }))
  } catch (error) {
    logger.debug('Failed to dispatch service worker event', { name, error })
  }
}

/**
 * Forward worker messages to the app. Attached once per page load, so UI
 * can react to worker notifications without importing this module.
 */
// eslint-disable-next-line no-unused-vars
function attachMessageListener(onMessage?: (data: ServiceWorkerMessage) => void): void {
  if (messageListenerAttached) return
  messageListenerAttached = true

  navigator.serviceWorker.addEventListener('message', event => {
    const data = event.data as ServiceWorkerMessage | null
    if (!data || typeof data.type !== 'string') return

    try {
      onMessage?.(data)
    } catch (error) {
      logger.warn('Service worker message handler threw', error)
    }
    dispatchWindowEvent(SW_MESSAGE_EVENT, data)
  })
}

/**
 * Best-effort removal of any worker left behind by an older build. Used on the
 * development path so a stale worker cannot intercept navigation requests
 * during a dev or E2E run.
 */
async function unregisterServiceWorkers(): Promise<void> {
  try {
    const registrations = await navigator.serviceWorker.getRegistrations()
    await Promise.all(registrations.map(registration => registration.unregister()))
    if (registrations.length > 0) {
      logger.debug('Unregistered service workers in development', { count: registrations.length })
    }
  } catch (error) {
    logger.debug('Service worker cleanup failed', error)
  }
}

/**
 * Watch for a new worker being installed while an older one still controls the
 * page, and announce it. On the very first install there is nothing to replace,
 * so we stay quiet. The worker activates itself (see the header note), so this
 * is notification only - no reload is required for correctness.
 */
function watchForUpdates(
  registration: ServiceWorkerRegistration,
  // eslint-disable-next-line no-unused-vars
  onUpdateAvailable?: (registration: ServiceWorkerRegistration) => void
): void {
  registration.addEventListener('updatefound', () => {
    const installing = registration.installing
    if (!installing) return

    installing.addEventListener('statechange', () => {
      if (installing.state !== 'installed') return
      if (!navigator.serviceWorker.controller) return

      logger.info('Service worker update available')
      try {
        onUpdateAvailable?.(registration)
      } catch (error) {
        logger.warn('onUpdateAvailable callback threw', error)
      }
      dispatchWindowEvent(SW_UPDATE_EVENT, { registration })
    })
  })
}

/**
 * Register the TuneForge service worker.
 *
 * No-op on the server, in development, and in browsers without support. Never
 * throws. Resolves to the registration, or `null` if registration was skipped
 * or failed.
 */
export async function registerServiceWorker(
  options: ServiceWorkerOptions = {}
): Promise<ServiceWorkerRegistration | null> {
  try {
    if (typeof window === 'undefined') return null

    if (process.env.NODE_ENV !== 'production') {
      // Dev server: never register. Also clear out anything a previous build
      // left behind so it cannot serve stale documents to the E2E suite.
      void unregisterServiceWorkers()
      return null
    }

    if (!isServiceWorkerSupported()) {
      logger.debug('Service workers unsupported, skipping registration')
      return null
    }

    const swUrl = resolveServiceWorkerUrl()
    const registration = await navigator.serviceWorker.register(swUrl, {
      scope: SERVICE_WORKER_SCOPE,
    })
    logger.info('Service worker registered', { url: swUrl, scope: SERVICE_WORKER_SCOPE })

    attachMessageListener(options.onMessage)
    watchForUpdates(registration, options.onUpdateAvailable)

    // Fire and forget: `ready` resolves once a worker is controlling the page,
    // which can be after the current load. Never awaited by the caller.
    void navigator.serviceWorker.ready
      .then(ready => {
        logger.debug('Service worker ready', { scope: ready.scope, active: ready.active?.state })
      })
      .catch(error => {
        logger.debug('navigator.serviceWorker.ready rejected', error)
      })

    return registration
  } catch (error) {
    logger.warn('Service worker registration failed', error)
    return null
  }
}

/**
 * Drop-in component for the root layout. Renders nothing, registers in an
 * effect after hydration, and costs nothing on the server.
 */
export function ServiceWorkerRegistrar(): null {
  useEffect(() => {
    void registerServiceWorker()
  }, [])

  return null
}