import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function GET() {
  try {
    const filePath = path.join(process.cwd(), 'cars.json')
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'))
    const allCars = Array.isArray(raw) ? raw : raw.cars

    const enrichedCars = allCars.map(function(car) {
      return {
        manufacturer: car.make,
        model: car.model,
        year: car.year,
        pi: { value: car.pi },
        drive: car.drive,
        cls: car.cls,
        weight: car.weight,
        weightKg: car.weight,
        fd: car.fd,
        gears: car.gears,
        frontPct: car.frontWeight ? Math.round(car.frontWeight * 100) : null,
        frontWeight: car.frontWeight || null,
        horsepower: car.horsepower || null,
        engine: null,
        stats: null,
        type: '',
        fullName: car.year + ' ' + car.make + ' ' + car.model,
      }
    })

    return NextResponse.json(
      enrichedCars.sort(function(a, b) {
        return a.manufacturer.localeCompare(b.manufacturer) ||
          b.model.localeCompare(a.model) ||
          (parseInt(a.year) || 0) - (parseInt(b.year) || 0)
      })
    )
  } catch (error) {
    console.error('Error loading car data:', error)
    return NextResponse.json({ error: 'Failed to load car data' }, { status: 500 })
  }
}
