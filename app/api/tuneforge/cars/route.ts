import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function GET(request: Request) {
  try {
    const filePath = path.join(process.cwd(), 'public', 'tuneforge-cars.json')
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'))

    const { searchParams } = new URL(request.url)
    const make = searchParams.get('make')?.toLowerCase()
    const model = searchParams.get('model')?.toLowerCase()

    let cars = data.cars

    if (make) {
      cars = cars.filter((car: { make: string }) => car.make.toLowerCase() === make)
    }
    if (model) {
      cars = cars.filter((car: { model: string }) => car.model.toLowerCase() === model)
    }

    return NextResponse.json({
      cars,
      version: data.version,
      updated: data.updated
    })
  } catch (error) {
    console.error('Error loading tuneforge cars:', error)
    return NextResponse.json({ error: 'Failed to load car data' }, { status: 500 })
  }
}
