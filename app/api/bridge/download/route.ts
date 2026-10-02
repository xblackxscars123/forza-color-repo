import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import AdmZip from 'adm-zip'

import { logger } from '@/lib/utils/logger'

const log = logger.child({ route: 'bridge-download' })

export async function GET() {
  try {
    const bridgeDir = path.join(process.cwd(), 'public', 'bridge')
    const projectRoot = process.cwd()
    const zip = new AdmZip()

    const bridgeFiles = [
      'forza-telemetry-bridge.js',
      'start-bridge.bat',
      'package.json',
    ]

    for (const file of bridgeFiles) {
      const filePath = path.join(bridgeDir, file)
      if (fs.existsSync(filePath)) {
        zip.addFile(file, Buffer.from(fs.readFileSync(filePath, 'utf8')))
      }
    }

    const pythonServicesDir = path.join(projectRoot, 'python-services')
    if (fs.existsSync(pythonServicesDir)) {
      zip.addLocalFolder(pythonServicesDir, 'python-services')

      const startPy = `@echo off\ncd /d "%~dp0python-services"\npython -m uvicorn api.main:app --host 0.0.0.0 --port 8000\npause\n`
      zip.addFile('start-telemetry-service.bat', Buffer.from(startPy, 'utf8'))

      const readme = `# Telemetry Session Analysis\n\nThis folder contains the Python telemetry service for lap recording and analysis.\n\n## Setup\n\n1. Install Python 3.9+ from python.org\n2. Open Command Prompt in this folder\n3. Run: pip install -r requirements.txt\n4. Run: start-telemetry-service.bat\n\n## What it does\n\n- Receives FH6 Data Out UDP stream on port 5300\n- Records laps to sessions/ folder\n- Provides analysis endpoints for the web UI\n\n## Endpoints\n\n- GET  /api/telemetry/sessions - list recorded sessions\n- GET  /api/telemetry/sessions/{name}/summary - tune analysis\n- GET  /api/telemetry/sessions/{name}/build - build recommendations\n- GET  /api/telemetry/sessions/{name}/coach - driver coaching\n- GET  /api/telemetry/sessions/{name}/compare - compare two laps\n- POST /api/telemetry/record/start - start recording\n- POST /api/telemetry/record/stop - stop recording\n- GET  /api/telemetry/snapshot - latest live frame\n\n## Notes\n\n- The web UI proxies requests to this service at http://localhost:8000\n- Make sure both the Node.js bridge AND this Python service are running\n- Sessions are saved to python-services/sessions/\n`
      zip.addFile('python-services/README.md', Buffer.from(readme, 'utf8'))
    }

    const readme = `# Forza Telemetry & Analysis Package\n\nThis zip contains everything needed for live telemetry and session analysis.\n\n## Quick Start\n\n### Option A: Live Telemetry Only (Node.js)\n1. Extract this folder\n2. Open Command Prompt here\n3. Run: npm install\n4. Run: npm start\n5. Set Forza Data Out to IP: 127.0.0.1, Port: 5300, Format: Dash\n\n### Option B: Full Analysis (Node.js + Python)\n1. Complete Option A steps 1-4\n2. Run: start-telemetry-service.bat\n3. Open http://localhost:8000 in browser to verify Python service\n4. Go to /telemetry in the web app to see live data and analysis\n\n## Files\n\n- forza-telemetry-bridge.js  - Node.js UDP to WebSocket bridge\n- start-bridge.bat           - Windows launcher for bridge\n- package.json               - Node.js dependencies\n- python-services/           - Python telemetry analysis service\n- start-telemetry-service.bat - Windows launcher for Python service\n- README.txt                 - This file\n\n## Troubleshooting\n\n**Bridge not connecting:**\n- Make sure Forza Data Out is enabled\n- Check that port 5300 is not blocked by firewall\n- Try running Command Prompt as Administrator\n\n**Python service not starting:**\n- Make sure Python 3.9+ is installed: python --version\n- Install dependencies: pip install -r python-services/requirements.txt\n- Check that port 8000 is not in use\n\n**No telemetry data in web app:**\n- Make sure BOTH services are running\n- Bridge should show "UDP listening on 0.0.0.0:5300"\n- Python service should show "Uvicorn running on http://0.0.0.0:8000"\n- Refresh the /telemetry page\n\n## Links\n\n- Web app: http://localhost:3000\n- Telemetry page: http://localhost:3000/telemetry\n- Python API: http://localhost:8000\n`
    zip.addFile('README.txt', Buffer.from(readme, 'utf8'))

    const zipBuffer = zip.toBuffer()
    
    return new Response(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename="forza-telemetry-package.zip"',
        'Content-Length': zipBuffer.length.toString(),
      },
    })
  } catch (error) {
    log.error('Error creating zip:', error)
    return NextResponse.json({ error: 'Failed to create download package' }, { status: 500 })
  }
}
