import { NextResponse } from 'next/server'
import { isPythonApiAvailable, PYTHON_API_BASE } from '@/lib/services/pythonApi'

export async function GET(request: Request, { params }: { params: { slug?: string[] } }) {
  if (!isPythonApiAvailable()) {
    return NextResponse.json({ 
      error: 'Python telemetry service not available',
      hint: 'Start the Python service: cd python-services && python -m uvicorn api.main:app --host 0.0.0.0 --port 8000'
    }, { status: 503 })
  }

  const slug = params.slug?.join('/') || ''
  const url = new URL(request.url)
  
  try {
    const targetUrl = `${PYTHON_API_BASE}/telemetry${slug ? '/' + slug : ''}${url.search}`
    const response = await fetch(targetUrl, {
      headers: { 'Accept': 'application/json' },
    })

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Telemetry proxy error:', error)
    return NextResponse.json({ error: 'Failed to fetch telemetry data' }, { status: 500 })
  }
}

export async function POST(request: Request, { params }: { params: { slug?: string[] } }) {
  if (!isPythonApiAvailable()) {
    return NextResponse.json({ 
      error: 'Python telemetry service not available',
      hint: 'Start the Python service: cd python-services && python -m uvicorn api.main:app --host 0.0.0.0 --port 8000'
    }, { status: 503 })
  }

  const slug = params.slug?.join('/') || ''
  const url = new URL(request.url)
  
  try {
    const body = await request.json()
    const targetUrl = `${PYTHON_API_BASE}/telemetry${slug ? '/' + slug : ''}${url.search}`
    const response = await fetch(targetUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(body),
    })

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Telemetry proxy error:', error)
    return NextResponse.json({ error: 'Failed to fetch telemetry data' }, { status: 500 })
  }
}
