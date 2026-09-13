import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const STATS_KEYS = ['speed', 'handling', 'acceleration', 'launch', 'braking', 'offroad']
const RARITIES = new Set(['Common', 'Rare', 'Epic', 'Legendary'])

function normalizeText(value) {
  return String(value || '')
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/[`~!@#$%^&*()_+=\[\]{};':"\\|,.<>\/?]/g, ' ')
    .replace(/\s+/g, ' ')
}

function stripAccents(value) {
  return normalizeText(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function normalizeModel(value) {
  return normalizeText(value).replace(/^#\d+\s*/, '')
}

function normalizeKey(manufacturer, model, year) {
  return `${normalizeText(manufacturer)}|${normalizeModel(model)}|${String(year || '')}`
}

function normalizeNameKey(manufacturer, model) {
  return `${normalizeText(manufacturer)}|${normalizeModel(model)}`
}

function normalizeAccentKey(manufacturer, model) {
  return `${stripAccents(manufacturer)}|${stripAccents(normalizeModel(model))}`
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'))
}

function numeric(value, fallback = null) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function validClass(value, fallback = 'N/A') {
  return ['D', 'C', 'B', 'A', 'S1', 'S2', 'R', 'X'].includes(String(value)) ? value : fallback
}

function validDrivetrain(value, fallback = 'RWD') {
  return ['AWD', 'FWD', 'RWD'].includes(String(value).toUpperCase()) ? String(value).toUpperCase() : fallback
}

function nearestRecord(records, year) {
  if (!records || records.length === 0) return null
  const target = numeric(year, 0)
  return records.reduce((best, record) => {
    const distance = Math.abs(numeric(record.year, target) - target)
    const bestDistance = Math.abs(numeric(best.year, target) - target)
    return distance < bestDistance ? record : best
  }, records[0])
}

function average(records, field) {
  const values = records
    .map(record => numeric(record[field]))
    .filter(value => value !== null)
  if (values.length === 0) return null
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function median(values) {
  const sorted = values.filter(value => value !== null).sort((a, b) => a - b)
  if (sorted.length === 0) return null
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

function makeStats(values) {
  return Object.fromEntries(STATS_KEYS.map(key => [key, Math.round((numeric(values[key], 5) || 5) * 10) / 10]))
}

function estimateWeight(type, piClass) {
  const typeBase = {
    Hypercar: 1100,
    'Track Car': 1050,
    'Sports Car': 1300,
    Supercar: 1350,
    Coupe: 1400,
    Convertible: 1450,
    Classic: 1500,
    'Rally Car': 1350,
    Sedan: 1600,
    Wagon: 1650,
    SUV: 2050,
    Truck: 2300,
  }
  const classAdjustment = { X: -250, S2: -200, S1: -150, A: -50, B: 0, C: 50, D: 100, R: -100 }
  return (typeBase[type] || 1450) + (classAdjustment[piClass] || 0)
}

function estimateFrontWeight(type, drivetrain) {
  const typeBase = {
    Hypercar: 0.45,
    'Track Car': 0.48,
    Supercar: 0.46,
    'Sports Car': 0.52,
    Coupe: 0.54,
    Convertible: 0.53,
    Classic: 0.5,
    'Rally Car': 0.52,
    Sedan: 0.58,
    Wagon: 0.57,
    SUV: 0.56,
    Truck: 0.55,
  }
  let value = typeBase[type] || 0.52
  if (drivetrain === 'FWD') value = Math.min(value + 0.05, 0.65)
  if (drivetrain === 'RWD') value = Math.max(value - 0.02, 0.4)
  return Math.round(value * 100) / 100
}

function estimateEngine(piValue, acceleration) {
  const horsepower = Math.max(150, Math.round((piValue - 400) * 1.8 + (acceleration || 5) * 18))
  const aspirated = piValue < 700
  const displacement = Math.round((aspirated ? 2.4 + horsepower / 400 : 1.8 + horsepower / 600) * 10) / 10
  const cylinders = horsepower < 300 ? 4 : horsepower < 500 ? 6 : horsepower < 700 ? 8 : 10
  return {
    displacement,
    cylinders,
    aspiration: aspirated ? 'NA' : 'Turbo',
    horsepower,
  }
}

function buildIndexes(optimizedCars) {
  const exact = new Map()
  const names = new Map()
  const accentNames = new Map()
  const byManufacturer = new Map()
  const byClassDrive = new Map()
  const global = {
    stats: Object.fromEntries(STATS_KEYS.map(key => [key, []])),
    prices: [],
    types: [],
    countries: [],
    rarities: [],
  }

  for (const car of optimizedCars) {
    const manufacturer = String(car.manufacturer || '')
    const model = String(car.model || '')
    const year = String(car.year || '')
    const exactKey = normalizeKey(manufacturer, model, year)
    const nameKey = normalizeNameKey(manufacturer, model)
    const accentKey = normalizeAccentKey(manufacturer, model)
    const manufacturerKey = normalizeText(manufacturer)
    const classDriveKey = `${validClass(car.pi?.class, 'A')}|${validDrivetrain(car.drivetrain || car.drive, 'RWD')}`

    if (!exact.has(exactKey)) exact.set(exactKey, [])
    exact.get(exactKey).push(car)
    if (!names.has(nameKey)) names.set(nameKey, [])
    names.get(nameKey).push(car)
    if (!accentNames.has(accentKey)) accentNames.set(accentKey, [])
    accentNames.get(accentKey).push(car)

    if (!byManufacturer.has(manufacturerKey)) {
      byManufacturer.set(manufacturerKey, {
        stats: Object.fromEntries(STATS_KEYS.map(key => [key, []])),
        prices: [],
        types: [],
        countries: [],
        rarities: [],
      })
    }
    const manufacturerStats = byManufacturer.get(manufacturerKey)
    for (const key of STATS_KEYS) manufacturerStats.stats[key].push(numeric(car.stats?.[key]))
    manufacturerStats.prices.push(numeric(car.price))
    manufacturerStats.types.push(car.type)
    manufacturerStats.countries.push(car.country)
    manufacturerStats.rarities.push(car.rarity)

    if (!byClassDrive.has(classDriveKey)) {
      byClassDrive.set(classDriveKey, {
        stats: Object.fromEntries(STATS_KEYS.map(key => [key, []])),
        prices: [],
        types: [],
        countries: [],
        rarities: [],
      })
    }
    const classDriveStats = byClassDrive.get(classDriveKey)
    for (const key of STATS_KEYS) classDriveStats.stats[key].push(numeric(car.stats?.[key]))
    classDriveStats.prices.push(numeric(car.price))
    classDriveStats.types.push(car.type)
    classDriveStats.countries.push(car.country)
    classDriveStats.rarities.push(car.rarity)

    for (const key of STATS_KEYS) global.stats[key].push(numeric(car.stats?.[key]))
    global.prices.push(numeric(car.price))
    global.types.push(car.type)
    global.countries.push(car.country)
    global.rarities.push(car.rarity)
  }

  return { exact, names, accentNames, byManufacturer, byClassDrive, global }
}

function aggregateFallback(indexes, manufacturer, piClass, drivetrain) {
  const manufacturerKey = normalizeText(manufacturer)
  const manufacturerStats = indexes.byManufacturer.get(manufacturerKey)
  const classDriveKey = `${validClass(piClass, 'A')}|${validDrivetrain(drivetrain, 'RWD')}`
  const classDriveStats = indexes.byClassDrive.get(classDriveKey)
  const source = manufacturerStats || classDriveStats || null
  const statsSource = source || indexes.global
  const prices = source?.prices.length ? source.prices : indexes.global.prices
  const types = source?.types.length ? source.types : indexes.global.types
  const countries = source?.countries.length ? source.countries : indexes.global.countries
  const rarities = source?.rarities.length ? source.rarities : indexes.global.rarities

  return {
    type: types.length ? types[Math.floor(types.length / 2)] : 'Unknown',
    price: median(prices) || 235420,
    rarity: RARITIES.has(rarities[Math.floor(rarities.length / 2)]) ? rarities[Math.floor(rarities.length / 2)] : 'Common',
    country: countries.length ? countries[Math.floor(countries.length / 2)] : 'United States',
    stats: makeStats(Object.fromEntries(STATS_KEYS.map(key => [key, average(statsSource.stats[key], key)]))),
  }
}

function findOptimized(indexes, car) {
  const year = String(car.year || '')
  const exact = indexes.exact.get(normalizeKey(car.make, car.model, year))
  if (exact) return nearestRecord(exact, year)

  const names = indexes.names.get(normalizeNameKey(car.make, car.model))
  if (names) return nearestRecord(names, year)

  const accentNames = indexes.accentNames.get(normalizeAccentKey(car.make, car.model))
  if (accentNames) {
    const sameYear = accentNames.filter(record => String(record.year || '') === year)
    return sameYear.length ? nearestRecord(sameYear, year) : nearestRecord(accentNames, year)
  }

  return null
}

export async function GET() {
  try {
    const masterPath = path.join(process.cwd(), 'app', 'data', 'master_database.json')
    const optimizedPath = path.join(process.cwd(), 'app', 'data', 'cars-optimized.json')
    const masterData = readJson(masterPath)
    const optimizedData = readJson(optimizedPath)
    const allCars = Array.isArray(masterData) ? masterData : masterData.cars
    const optimizedCars = Array.isArray(optimizedData) ? optimizedData : optimizedData.cars
    const indexes = buildIndexes(optimizedCars)

    const enrichedCars = allCars.map(function(car) {
      const optimized = findOptimized(indexes, car)
      const fallback = aggregateFallback(indexes, car.make, car.cls, car.drive)
      const metadata = optimized || fallback
      const piValue = numeric(car.pi, null) ?? numeric(metadata.pi?.value, 500) ?? 500
      const piClass = validClass(car.cls, validClass(metadata.pi?.class, 'N/A'))
      const drivetrain = validDrivetrain(car.drive, validDrivetrain(metadata.drivetrain || metadata.drive, 'RWD'))
      const type = String(metadata.type || 'Unknown')
      const weight = numeric(car.weight, null) > 0 ? numeric(car.weight) : estimateWeight(type, piClass)
      const frontWeight = numeric(car.frontWeight, null) > 0 ? numeric(car.frontWeight) : estimateFrontWeight(type, drivetrain)
      const horsepower = numeric(car.horsepower, null) > 0 ? numeric(car.horsepower) : estimateEngine(piValue, metadata.stats?.acceleration).horsepower
      const engine = {
        displacement: numeric(car.engine?.displacement, estimateEngine(piValue, metadata.stats?.acceleration).displacement),
        cylinders: numeric(car.engine?.cylinders, estimateEngine(piValue, metadata.stats?.acceleration).cylinders),
        aspiration: car.engine?.aspiration || (piValue < 700 ? 'NA' : 'Turbo'),
        horsepower,
      }
      const stats = metadata.stats && STATS_KEYS.every(key => numeric(metadata.stats[key]) !== null)
        ? makeStats(metadata.stats)
        : fallback.stats

      return {
        manufacturer: car.make || metadata.manufacturer || '',
        make: car.make || metadata.manufacturer || '',
        model: car.model || '',
        year: String(car.year || metadata.year || ''),
        pi: { value: piValue, class: piClass },
        piValue,
        piClass,
        drive: drivetrain,
        drivetrain,
        cls: piClass,
        weight,
        weightKg: weight,
        weightLbs: Math.round(weight * 2.20462),
        fd: numeric(car.fd, null),
        gears: Array.isArray(car.gears) ? car.gears : null,
        frontPct: Math.round(frontWeight * 100),
        frontWeight,
        horsepower,
        engine,
        stats,
        type,
        price: numeric(car.price, null) ?? numeric(metadata.price, 235420) ?? 235420,
        rarity: RARITIES.has(metadata.rarity) ? metadata.rarity : 'Common',
        country: metadata.country || 'United States',
        fullName: `${car.year || metadata.year || ''} ${car.make || metadata.manufacturer || ''} ${car.model || ''}`.trim(),
      }
    })

    return NextResponse.json(
      enrichedCars.sort(function(a, b) {
        return a.manufacturer.localeCompare(b.manufacturer) ||
          a.model.localeCompare(b.model) ||
          (parseInt(a.year) || 0) - (parseInt(b.year) || 0)
      })
    )
  } catch (error) {
    console.error('Error loading car data:', error)
    return NextResponse.json({ error: 'Failed to load car data' }, { status: 500 })
  }
}
