/**
 * logger.ts — centralized logger for API routes and server code.
 *
 * Development: human readable single-line output.
 * Production:  one JSON object per line, debug level suppressed.
 *
 * Usage:
 *   import { logger } from "@/lib/utils/logger"
 *
 *   logger.info("Cache miss", { key })
 *   const log = logger.child({ route: "chat" })
 *   log.error("Failed to generate response", error)
 */

export type LogLevel = "debug" | "info" | "warn" | "error"

export type LogMetadata = Record<string, unknown>

const LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40
}

const isDev = process.env.NODE_ENV === "development"

const minLevel: LogLevel = isDev ? "debug" : "info"

function shouldLog(level: LogLevel): boolean {
  return LEVEL_ORDER[level] >= LEVEL_ORDER[minLevel]
}

function serializeError(error: unknown): Record<string, unknown> {
  if (error instanceof Error) {
    const meta: Record<string, unknown> = { error: error.message }
    if (error.stack) meta.stack = error.stack
    const cause = (error as { cause?: unknown }).cause
    if (cause !== undefined) meta.cause = String(cause)
    return meta
  }
  return { error: String(error) }
}

function normalizeMetadata(meta: unknown): LogMetadata {
  if (meta === undefined || meta === null) return {}
  if (meta instanceof Error) return serializeError(meta)
  if (typeof meta === "object" && !Array.isArray(meta)) return meta as LogMetadata
  return { detail: meta }
}

function formatValue(value: unknown): string {
  if (value === null) return "null"
  if (value === undefined) return "undefined"
  if (typeof value === "string") return value
  if (typeof value === "number" || typeof value === "boolean") return String(value)
  if (value instanceof Error) return value.name + ": " + value.message
  try {
    return JSON.stringify(value) ?? String(value)
  } catch {
    return String(value)
  }
}

function formatDev(
  level: LogLevel,
  timestamp: string,
  message: string,
  context: LogMetadata,
  meta: LogMetadata
): string {
  const parts = [timestamp, "[" + level.toUpperCase() + "]", message]

  const merged: LogMetadata = { ...context, ...meta }
  const keys = Object.keys(merged)
  if (keys.length > 0) {
    parts.push(keys.map((key) => key + "=" + formatValue(merged[key])).join(" "))
  }

  return parts.join(" ")
}

function safeStringify(payload: LogMetadata): string {
  const seen = new WeakSet<object>()
  try {
    return (
      JSON.stringify(payload, (_key, value) => {
        if (typeof value === "object" && value !== null) {
          if (seen.has(value)) return "[Circular]"
          seen.add(value)
        }
        if (typeof value === "bigint") return value.toString()
        if (value instanceof Error) return serializeError(value)
        return value
      }) ?? "{}"
    )
  } catch {
    return JSON.stringify({
      timestamp: payload.timestamp,
      level: payload.level,
      message: payload.message
    })
  }
}

function write(
  level: LogLevel,
  message: string,
  context: LogMetadata,
  meta: unknown
): void {
  if (!shouldLog(level)) return

  const metadata = normalizeMetadata(meta)
  const timestamp = new Date().toISOString()

  if (isDev) {
    const line = formatDev(level, timestamp, message, context, metadata)
    if (level === "error") {
      console.error(line)
    } else if (level === "warn") {
      console.warn(line)
    } else {
      // eslint-disable-next-line no-console
      console.log(line)
    }
    return
  }

  const payload: LogMetadata = {
    timestamp,
    level,
    message,
    ...context,
    ...metadata
  }

  const line = safeStringify(payload)
  if (level === "error") {
    console.error(line)
  } else if (level === "warn") {
    console.warn(line)
  } else {
    // eslint-disable-next-line no-console
    console.log(line)
  }
}

/* The base no-unused-vars rule is not TypeScript-aware and flags
   interface method signatures. The @typescript-eslint rule is clean. */
/* eslint-disable no-unused-vars */
export interface Logger {
  debug(message: string, meta?: unknown): void
  info(message: string, meta?: unknown): void
  warn(message: string, meta?: unknown): void
  error(message: string, meta?: unknown): void
  child(context: LogMetadata): Logger
}
/* eslint-enable no-unused-vars */

function createLogger(context: LogMetadata = {}): Logger {
  return {
    debug: (message, meta) => write("debug", message, context, meta),
    info: (message, meta) => write("info", message, context, meta),
    warn: (message, meta) => write("warn", message, context, meta),
    error: (message, meta) => write("error", message, context, meta),
    child: (childContext) => createLogger({ ...context, ...childContext })
  }
}

export const logger: Logger = createLogger()

/**
 * Convenience wrapper for the common case of logging a caught error.
 */
export function logError(
  message: string,
  error: unknown,
  context: LogMetadata = {}
): void {
  write("error", message, context, error)
}
