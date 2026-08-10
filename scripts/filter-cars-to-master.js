/**
 * filter-cars-to-master.js
 *
 * Filters cars-optimized.json to only keep cars that exist in master_database.json.
 * Matching is done by make + model (case-insensitive, normalized), preferring
 * year-specific matches when available.
 */

const fs = require('fs')
const path = require('path')

function normalize(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

// Load master database
const masterRaw = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'app', 'data', 'master_database.json'), 'utf8')
)
const masterCars = masterRaw.cars || []

// Build lookup sets from master
const masterByMakeModel = new Set()
const masterByYearMakeModel = new Set()

for (const car of masterCars) {
  const makeModel = `${normalize(car.make)}|${normalize(car.model)}`
  masterByMakeModel.add(makeModel)
  if (car.year) {
    masterByYearMakeModel.add(`${normalize(car.year)}|${makeModel}`)
  }
}

// Load optimized cars
const optRaw = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'app', 'data', 'cars-optimized.json'), 'utf8')
)
const optCars = Array.isArray(optRaw) ? optRaw : optRaw.cars || []

// Filter: keep cars that exist in master
const kept = []
const removed = []

for (const car of optCars) {
  const makeModel = `${normalize(car.manufacturer)}|${normalize(car.model)}`
  const yearMakeModel = car.year ? `${normalize(car.year)}|${makeModel}` : ''

  // Match by year+make+model first, then fall back to make+model
  const inMaster =
    (yearMakeModel && masterByYearMakeModel.has(yearMakeModel)) ||
    masterByMakeModel.has(makeModel)

  if (inMaster) {
    kept.push(car)
  } else {
    removed.push(`${car.manufacturer} ${car.model} (${car.year || '?'})`)
  }
}

// Write filtered data back (preserve original wrapper structure)
const output = Array.isArray(optRaw) ? kept : { ...optRaw, cars: kept }
fs.writeFileSync(
  path.join(process.cwd(), 'app', 'data', 'cars-optimized.json'),
  JSON.stringify(output, null, 2)
)

console.log(`Total optimized cars: ${optCars.length}`)
console.log(`Kept (in master):     ${kept.length}`)
console.log(`Removed (not in master): ${removed.length}`)
console.log('\nRemoved cars:')
removed.forEach(r => console.log(`  - ${r}`))