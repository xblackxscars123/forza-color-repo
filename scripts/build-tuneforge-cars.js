/**
 * build-tuneforge-cars.js
 *
 * Rebuilds the TuneForge car dataset from the full roster.
 *
 * Sources:
 *   - app/data/cars-optimized.json  -> the roster (make, model, year, type,
 *                                      PI class/value). Every car lives here.
 *   - app/data/master_database.json -> real physical data (drive, weight,
 *                                      final drive, gear ratios) for the
 *                                      subset of cars that has it.
 *
 * Cars without a master entry keep their real PI and inherit drive/weight
 * from the median/mode of the other cars of the same type, so the picker
 * covers the whole roster instead of 638 of 916 cars.
 *
 * Outputs:
 *   - public/tuneforge-cars.json  (served by /api/tuneforge/cars)
 *   - cars2.json                  (same data, flat format)
 *
 * Usage: node scripts/build-tuneforge-cars.js [--dry-run]
 */

const fs = require('fs')
const path = require('path')

const ROSTER_PATH = path.join(process.cwd(), 'app', 'data', 'cars-optimized.json')
const MASTER_PATH = path.join(process.cwd(), 'app', 'data', 'master_database.json')
const TUNEFORGE_PATH = path.join(process.cwd(), 'public', 'tuneforge-cars.json')
const FLAT_PATH = path.join(process.cwd(), 'cars2.json')
const DRY_RUN = process.argv.includes('--dry-run')

function norm(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

function median(values) {
  const list = values.filter(v => Number.isFinite(v) && v > 0).sort((a, b) => a - b)
  if (!list.length) return 0
  const mid = Math.floor(list.length / 2)
  return list.length % 2 ? list[mid] : Math.round((list[mid - 1] + list[mid]) / 2)
}

function mode(values) {
  const counts = new Map()
  for (const v of values) if (v) counts.set(v, (counts.get(v) || 0) + 1)
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
}

const roster = JSON.parse(fs.readFileSync(ROSTER_PATH, 'utf8')).cars || []
const master = JSON.parse(fs.readFileSync(MASTER_PATH, 'utf8')).cars || []

// Index master by make|model|year and make|model.
const masterFull = new Map()
const masterByModel = new Map()
for (const car of master) {
  const key = `${norm(car.make)}|${norm(car.model)}|${norm(car.year)}`
  if (!masterFull.has(key)) masterFull.set(key, car)
  const mm = `${norm(car.make)}|${norm(car.model)}`
  if (!masterByModel.has(mm)) masterByModel.set(mm, [])
  masterByModel.get(mm).push(car)
}

function findMaster(car) {
  const make = norm(car.manufacturer)
  const model = norm(car.model)
  const year = norm(car.year)
  const exact = masterFull.get(`${make}|${model}|${year}`)
  if (exact) return exact
  const candidates = masterByModel.get(`${make}|${model}`) || []
  if (candidates.length === 1) return candidates[0]
  if (!candidates.length) return null
  const target = Number(car.year)
  if (!Number.isFinite(target)) return null
  return candidates
    .map(c => ({ c, d: Math.abs(Number(c.year) - target) }))
    .sort((a, b) => a.d - b.d)[0].c
}

// Per-type profiles taken from the master entries that have real data.
const typeProfiles = new Map()
for (const car of master) {
  const rosterCar = roster.find(
    r => norm(r.manufacturer) === norm(car.make) && norm(r.model) === norm(car.model)
  )
  const type = rosterCar?.type
  if (!type) continue
  if (!typeProfiles.has(type)) typeProfiles.set(type, [])
  typeProfiles.get(type).push(car)
}
const classDefaultWeight = (cls) => {
  const defaults = { D: 1600, C: 1500, B: 1400, A: 1350, S1: 1200, S2: 1100, X: 1000 }
  return defaults[cls] || 1400
}
const typeProfile = (type) => {
  const rows = typeProfiles.get(type) || []
  return {
    weight: median(rows.map(c => Number(c.weight) || 0)),
    drive: mode(rows.map(c => c.drive)) || 'RWD',
  }
}

const built = []
let fromMaster = 0
let fromType = 0
const seen = new Set()

for (const car of roster) {
  const key = `${norm(car.manufacturer)}|${norm(car.model)}|${norm(car.year)}`
  if (seen.has(key)) continue
  seen.add(key)

  const m = findMaster(car)
  const profile = typeProfile(car.type)
  const cls = m?.cls || car.pi?.class || 'C'
  const pi = Number(m?.pi ?? car.pi?.value) || 0
  const weight = Number(m?.weight) || profile.weight || classDefaultWeight(cls)
  const drive = m?.drive || profile.drive || 'RWD'
  const transmission =
    m && Array.isArray(m.gears) && m.gears.length > 0 && Number(m.fd) > 0
      ? {
          gearCount: m.gears.length,
          ratios: m.gears.map(Number),
          finalDrive: Number(m.fd),
          source: 'factory',
        }
      : null

  if (m) fromMaster++
  else fromType++

  built.push({
    make: car.manufacturer,
    model: car.model,
    year: String(car.year ?? ''),
    drive,
    cls,
    weight,
    ev: false,
    pi,
    transmission,
  })
}

console.log(`roster cars:        ${roster.length}`)
console.log(`built cars:         ${built.length}`)
console.log(`from master:        ${fromMaster}`)
console.log(`from type profile:  ${fromType}`)
console.log(`with transmission:  ${built.filter(c => c.transmission).length}`)
console.log(`with weight:        ${built.filter(c => c.weight > 0).length}`)

if (!DRY_RUN) {
  const version = 4
  const updated = new Date().toISOString().slice(0, 10)
  const crlf = (value) => JSON.stringify(value, null, 2).replace(/\n/g, '\r\n') + '\r\n'
  fs.writeFileSync(TUNEFORGE_PATH, crlf({ version, updated, cars: built }))
  console.log(`\nWrote ${TUNEFORGE_PATH}`)

  // Flat working copy at the repo root.
  const flat = built.map(c => ({
    make: c.make,
    model: c.model,
    year: c.year,
    drive: c.drive,
    cls: c.cls,
    weight: c.weight,
    ev: c.ev,
    pi: c.pi,
    ...(c.transmission
      ? { fd: c.transmission.finalDrive, gears: c.transmission.ratios }
      : {}),
  }))
  fs.writeFileSync(FLAT_PATH, crlf({ version, updated, cars: flat }))
  console.log(`Wrote ${FLAT_PATH}`)
}
