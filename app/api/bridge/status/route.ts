import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function GET() {
  try {
    const bridgeDir = path.join(process.cwd(), 'public', 'bridge')
    const hasBridge = fs.existsSync(path.join(bridgeDir, 'forza-telemetry-bridge.js'))
    
    return NextResponse.json({
      available: hasBridge,
      version: hasBridge ? '1.0.0' : null,
    })
  } catch {
    return NextResponse.json({ available: false, version: null }, { status: 500 })
  }
}
