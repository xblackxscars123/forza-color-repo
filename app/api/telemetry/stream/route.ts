import { NextResponse } from 'next/server'
import { logger } from '@/lib/utils/logger'

const log = logger.child({ route: 'telemetry-stream' })

// In-memory store of connected SSE clients and latest parsed frame
const clients: Set<WritableStreamDefaultWriter> = new Set()
let latestFrame: any = null

export const dynamic = 'force-dynamic'

export async function GET(_request: Request) {
  const { readable, writable } = new TransformStream()
  const writer = writable.getWriter()
  clients.add(writer)

  // Remove client when stream closes or errors
  writer.closed.then(() => {
    clients.delete(writer)
  }).catch(() => {
    clients.delete(writer)
  })

  // Send latest frame immediately if available
  if (latestFrame) {
    try {
      writer.write(encoderEncode(`data: ${JSON.stringify(latestFrame)}\n\n`))
    } catch {}
  }

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
    },
  })
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { frame, source } = body

    if (frame) {
      latestFrame = frame
      const data = encoderEncode(`data: ${JSON.stringify(frame)}\n\n`)
      for (const ctrl of clients) {
        try {
          ctrl.write(data)
        } catch {
          clients.delete(ctrl)
        }
      }
      log.debug('telemetry frame broadcast', { source, hasFrame: !!frame })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    log.error('telemetry stream POST failed', { error: String(error) })
    return NextResponse.json({ error: 'Failed to process telemetry frame' }, { status: 500 })
  }
}

const encoder = new TextEncoder()
function encoderEncode(str: string): Uint8Array {
  return encoder.encode(str)
}
