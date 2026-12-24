import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { searchCars, tuneforgeHaystack } from '@/lib/utils/carSearch'

type Car = {
  make: string
  model: string
  year: string
  drive: string
  cls: string
  weight: number
  ev: boolean
  pi: number
  transmission: {
    gearCount: number
    ratios: number[]
    finalDrive: number
    source: string
  } | null
}

// Parsed once per server process: the dataset is read from disk and parsed
// on every request otherwise.
let cached: { cars: Car[]; version: unknown; updated: unknown } | null = null

function loadCars() {
  if (cached) return cached
  const filePath = path.join(process.cwd(), 'public', 'tuneforge-cars.json')
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'))
  cached = { cars: data.cars || [], version: data.version, updated: data.updated }
  return cached
}

export async function GET(request: Request) {
  try {
    const { cars, version, updated } = loadCars()

    const { searchParams } = new URL(request.url)
    const make = searchParams.get('make')?.toLowerCase()
    const model = searchParams.get('model')?.toLowerCase()
    const q = searchParams.get('q')?.toLowerCase()?.trim()

    let result = cars

    if (make) {
      result = result.filter(car => car.make.toLowerCase().startsWith(make))
    }
    if (model) {
      result = result.filter(car => car.model.toLowerCase().startsWith(model))
    }
    if (q) {
      result = searchCars(result, q, tuneforgeHaystack)
    }

    return NextResponse.json({
      cars: result,
      total: result.length,
      version,
      updated,
    })
  } catch (error) {
    console.error('Error loading tuneforge cars:', error)
    return NextResponse.json({ error: 'Failed to load car data' }, { status: 500 })
  }
}
