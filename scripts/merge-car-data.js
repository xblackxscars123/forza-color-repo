/**
 * merge-car-data.js
 *
 * The runtime dataset (app/data/cars-optimized.json) lost its data set for
 * 499 of its 902 cars: stats collapsed to 0, PI fell back to 500, country
 * became "Unknown", price 0, rarity "Common". The scraped source of truth
 * (public/data/cars-optimized.json, KudosPrime FH5) still holds the real
 * values for most of them, and app/data/master_database.json holds real
 * PI/weight for a few more.
 *
 * Resolution order for a blank row:
 *   1. public/data/cars-optimized.json  -> real scraped values
 *   2. app/data/master_database.json     -> real PI class/value + weight
 *   3. type-based estimate               -> PI class/value, stats, rarity,
 *                                           price and country derived from the
 *                                           median/mode of every car of the
 *                                           same type in the scraped source
 *
 * Cars that only exist in the source are appended. Model names are matched
 * with accents and punctuation normalised, so "Coupé" matches "Coupe".
 *
 * Two copies of the runtime dataset are tracked in git and must stay identical:
 *   app/data/cars-optimized.json  -> used by scripts and tooling
 *   data/cars-optimized.json       -> imported by the UI via the "@/*" alias
 *                                       (paths map "@/*" to the repo root)
 * Both are rewritten with the same merged payload.
 *
 * Usage: node scripts/merge-car-data.js [--dry-run]
 */

const fs = require('fs')
const path = require('path')

const RUNTIME_PATHS = [
  path.join(process.cwd(), 'app', 'data', 'cars-optimized.json'),
  path.join(process.cwd(), 'data', 'cars-optimized.json'),
]
const SOURCE_PATH = path.join(process.cwd(), 'public', 'data', 'cars-optimized.json')
const MASTER_PATH = path.join(process.cwd(), 'app', 'data', 'master_database.json')
const DRY_RUN = process.argv.includes('--dry-run')

const MOJIBAKE_RE = new RegExp('[\\u00C3\\u00C2][\\u0080-\\u00FF]')
const MOJIBAKE_RE_ALL = new RegExp('[\\u00C3\\u00C2][\\u0080-\\u00FF]', 'g')

/** Repair strings that were UTF-8 encoded then re-read as latin1. */
function fixMojibake(value) {
  if (typeof value !== 'string') return value
  if (!MOJIBAKE_RE.test(value)) return value
  try {
    const decoded = Buffer.from(value, 'latin1').toString('utf8')
    // A replacement char means the string held legitimate non-latin1 text
    // that latin1 decoding cannot round-trip. Leave it untouched.
    if (decoded.includes('\uFFFD')) return value
    const before = (value.match(MOJIBAKE_RE_ALL) || []).length
    const after = (decoded.match(MOJIBAKE_RE_ALL) || []).length
    return after < before ? decoded : value
  } catch {
    return value
  }
}

/** Apply the mojibake repair to every user-facing string of a row. */
function repairRow(car) {
  if (!car || typeof car !== 'object') return car
  const repaired = { ...car }
  for (const key of ['manufacturer', 'model', 'type', 'rarity', 'country']) {
    if (typeof car[key] === 'string') repaired[key] = fixMojibake(car[key])
  }
  return repaired
}

/** Lowercase, accent-free, alphanumeric-only key for matching. */
function norm(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

function median(values) {
  const list = values.filter(v => Number.isFinite(v)).sort((a, b) => a - b)
  if (!list.length) return 0
  const mid = Math.floor(list.length / 2)
  return list.length % 2 ? list[mid] : Math.round((list[mid - 1] + list[mid]) / 2)
}

function mode(values) {
  const counts = new Map()
  for (const v of values) counts.set(v, (counts.get(v) || 0) + 1)
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
}

/** Levenshtein distance, used for fuzzy type matching. */
function levenshtein(a, b) {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        prev[j] + 1,
        current[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      )
    }
    prev = current
  }
  return prev[b.length]
}

/** 0..1 similarity between two strings. */
function similarity(a, b) {
  const max = Math.max(a.length, b.length)
  if (!max) return 1
  return 1 - levenshtein(a, b) / max
}

const STAT_KEYS = ['speed', 'handling', 'acceleration', 'launch', 'braking', 'offroad']

/**
 * Country for manufacturers that the scraped source never covered. Several
 * entries are series names rather than builders ("Hot" for Hot Wheels,
 * "Extreme" for Extreme E) and use the country of the underlying marque.
 */
const COUNTRY_BY_MANUFACTURER = {
  AMG: 'Germany',
  Auto: 'Germany',
  Autozam: 'Japan',
  'Austin-Healey': 'UK',
  Casey: 'USA',
  Cupra: 'Spain',
  Deberti: 'USA',
  DeBerti: 'USA',
  DeLorean: 'UK',
  Donkervoort: 'Netherlands',
  Exomotive: 'USA',
  Extreme: 'International',
  Fiat: 'Italy',
  Forsberg: 'USA',
  Funco: 'USA',
  Gordon: 'UK',
  HDT: 'Australia',
  Holden: 'Australia',
  HSV: 'Australia',
  Hot: 'USA',
  ItalDesign: 'Italy',
  Jimco: 'USA',
  Lincoln: 'USA',
  Local: 'USA',
  Lucid: 'USA',
  Lynk: 'Sweden',
  Meyers: 'USA',
  Mercury: 'USA',
  MG: 'UK',
  Mini: 'UK',
  Morris: 'UK',
  NIO: 'China',
  Penhall: 'USA',
  RAESR: 'China',
  RAM: 'USA',
  Radical: 'UK',
  Reliant: 'UK',
  RJ: 'USA',
  Rivian: 'USA',
  Rossion: 'UK',
  Saleen: 'USA',
  Schuppan: 'Australia',
  SIERRA: 'USA',
  Spania: 'Spain',
  Universal: 'USA',
  VUHL: 'USA',
  W: 'International',
  WILLYS: 'USA',
  Wuling: 'China',
  Xpeng: 'China',
}

/** A runtime row is a placeholder when it carries no usable data set. */
function isPlaceholder(car) {
  const s = car.stats || {}
  const allZero = STAT_KEYS.every(k => !s[k])
  const noPi = !car.pi || Number(car.pi.value) <= 0 || Number(car.pi.value) === 500
  return allZero && (noPi || car.country === 'Unknown' || !car.price)
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

/** Index cars by make|model|year with a make|model fallback list. */
function buildIndex(cars, makeOf, modelOf, yearOf) {
  const full = new Map()
  const byMakeModel = new Map()
  for (const car of cars) {
    const make = norm(makeOf(car))
    const model = norm(fixMojibake(modelOf(car)))
    const year = norm(yearOf(car))
    full.set(`${make}|${model}|${year}`, car)
    const key = `${make}|${model}`
    if (!byMakeModel.has(key)) byMakeModel.set(key, [])
    byMakeModel.get(key).push(car)
  }
  return { full, byMakeModel }
}

function lookup(index, car) {
  const make = norm(car.make ?? car.manufacturer)
  const model = norm(fixMojibake(car.model))
  const year = norm(car.year)
  const exact = index.full.get(`${make}|${model}|${year}`)
  if (exact) return exact
  const candidates = index.byMakeModel.get(`${make}|${model}`) || []
  if (candidates.length === 0) return null
  if (candidates.length === 1) return candidates[0]
  const target = Number(car.year)
  if (!Number.isFinite(target)) return null
  return candidates
    .map(c => ({ car: c, delta: Math.abs(Number(c.year) - target) }))
    .sort((a, b) => a.delta - b.delta)[0].car
}

const runtime = readJson(RUNTIME_PATHS[0])
const source = readJson(SOURCE_PATH)
const master = readJson(MASTER_PATH)

const runtimeCars = runtime.cars || []
const sourceCars = source.cars || []
const masterCars = master.cars || []

const sourceIndex = buildIndex(sourceCars, c => c.manufacturer, c => c.model, c => c.year)
const masterIndex = buildIndex(masterCars, c => c.make, c => c.model, c => c.year)

// ── Type profiles from the scraped source: every blank car is filled with the
//    median/mode of the real cars that share its type.
const typeProfiles = new Map()
for (const car of sourceCars) {
  const type = car.type
  if (!type) continue
  if (!typeProfiles.has(type)) typeProfiles.set(type, [])
  typeProfiles.get(type).push(car)
}
const profileFor = (type) => {
  const rows = typeProfiles.get(type)
  if (!rows || !rows.length) return null
  const stats = {}
  for (const key of STAT_KEYS) stats[key] = median(rows.map(c => c.stats?.[key] ?? 0))
  return {
    piClass: mode(rows.map(c => c.pi?.class).filter(Boolean)) || 'C',
    piValue: median(rows.map(c => Number(c.pi?.value) || 0)),
    rarity: mode(rows.map(c => c.rarity).filter(Boolean)) || 'Common',
    price: median(rows.map(c => Number(c.price) || 0)),
    country: mode(rows.map(c => c.country).filter(Boolean)) || 'Unknown',
    stats,
  }
}

// Source type names differ by case and punctuation ("Unlimited Offroad" vs
// "Unlimited Off-Road"), so fall back to the closest type profile.
const sourceTypeKeys = [...typeProfiles.keys()].map(t => ({ type: t, key: norm(t) }))
const profileCache = new Map()
function profileForType(type) {
  if (profileCache.has(type)) return profileCache.get(type)
  let profile = profileFor(type)
  if (!profile) {
    const target = norm(type)
    let best = null
    let bestScore = 0
    for (const { type: candidate, key } of sourceTypeKeys) {
      const score = similarity(target, key)
      if (score > bestScore) {
        bestScore = score
        best = candidate
      }
    }
    if (best && bestScore >= 0.6) profile = profileFor(best)
  }
  profileCache.set(type, profile)
  return profile
}

// Country lookup per manufacturer (majority country for that make).
const countryByMake = new Map()
for (const car of sourceCars) {
  if (!car.manufacturer || !car.country) continue
  if (!countryByMake.has(car.manufacturer)) countryByMake.set(car.manufacturer, new Map())
  const counts = countryByMake.get(car.manufacturer)
  counts.set(car.country, (counts.get(car.country) || 0) + 1)
}
const countryForMake = (make) => {
  const counts = countryByMake.get(make)
  if (!counts) return null
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0]
}

function statsFrom(car) {
  const out = {}
  for (const key of STAT_KEYS) out[key] = Number(car.stats?.[key] ?? 0)
  return out
}

function fromSource(car, match) {
  return {
    year: String(match.year ?? car.year ?? ''),
    manufacturer: fixMojibake(match.manufacturer ?? car.manufacturer ?? ''),
    model: fixMojibake(match.model ?? car.model ?? ''),
    type: match.type ?? car.type ?? '',
    price: Number(match.price ?? 0),
    rarity: match.rarity ?? car.rarity ?? 'Common',
    country: match.country ?? car.country ?? 'Unknown',
    stats: statsFrom(match),
    pi: {
      class: match.pi?.class ?? car.pi?.class ?? 'D',
      value: Number(match.pi?.value ?? 0),
    },
  }
}

function fromMaster(car, match, profile) {
  const country = countryForMake(car.manufacturer) || car.country || 'Unknown'
  const stats = profile ? { ...profile.stats } : statsFrom(car)
  if (profile) {
    // Only keep the source stats if they carry data.
    for (const key of STAT_KEYS) if (!stats[key]) stats[key] = 0
  }
  return {
    year: String(match.year ?? car.year ?? ''),
    manufacturer: fixMojibake(car.manufacturer ?? ''),
    model: fixMojibake(car.model ?? ''),
    type: car.type ?? '',
    price: profile?.price ?? Number(car.price ?? 0),
    rarity: profile?.rarity ?? car.rarity ?? 'Common',
    country,
    stats,
    pi: {
      class: match.cls ?? profile?.piClass ?? car.pi?.class ?? 'D',
      value: Number(match.pi ?? profile?.piValue ?? 0),
    },
  }
}

function fromProfile(car, profile) {
  if (!profile) return car
  return {
    year: String(car.year ?? ''),
    manufacturer: fixMojibake(car.manufacturer ?? ''),
    model: fixMojibake(car.model ?? ''),
    type: car.type ?? '',
    price: profile.price,
    rarity: profile.rarity,
    country: countryForMake(car.manufacturer) || profile.country,
    stats: { ...profile.stats },
    pi: {
      class: profile.piClass,
      value: profile.piValue,
    },
  }
}

let viaSource = 0
let viaMaster = 0
let viaProfile = 0
const stillBlankNames = []

const merged = runtimeCars.map(car => {
  if (!isPlaceholder(car)) return car

  const sourceMatch = lookup(sourceIndex, car)
  if (sourceMatch) {
    viaSource++
    return fromSource(car, sourceMatch)
  }

  const masterMatch = lookup(masterIndex, car)
  if (masterMatch) {
    viaMaster++
    return fromMaster(car, masterMatch, profileForType(car.type))
  }

  const profile = profileForType(car.type)
  if (profile) {
    viaProfile++
    return fromProfile(car, profile)
  }

  stillBlankNames.push(`${car.manufacturer} ${car.model} (${car.year || '?'})`)
  return car
})

// Append source cars the runtime dataset never had.
const runtimeKeys = new Set(merged.map(c => `${norm(c.manufacturer)}|${norm(c.model)}|${norm(c.year)}`))
const runtimeMakeModels = new Set(merged.map(c => `${norm(c.manufacturer)}|${norm(c.model)}`))
let appended = 0
for (const car of sourceCars) {
  const key = `${norm(car.manufacturer)}|${norm(car.model)}|${norm(car.year)}`
  const mm = `${norm(car.manufacturer)}|${norm(car.model)}`
  if (runtimeKeys.has(key) || runtimeMakeModels.has(mm)) continue
  runtimeKeys.add(key)
  runtimeMakeModels.add(mm)
  merged.push({
    year: String(car.year ?? ''),
    manufacturer: fixMojibake(car.manufacturer ?? ''),
    model: fixMojibake(car.model ?? ''),
    type: car.type ?? '',
    price: Number(car.price ?? 0),
    rarity: car.rarity ?? 'Common',
    country: car.country ?? 'Unknown',
    stats: statsFrom(car),
    pi: {
      class: car.pi?.class ?? 'D',
      value: Number(car.pi?.value ?? 0),
    },
  })
  appended++
}

// ── Append cars the master database knows about but the runtime dataset
//    never had. These carry real physical data (PI class/value, weight), so
//    they only need a type, stats, price, rarity and country.
const rosterTypeIndex = merged
  .map(c => ({ key: `${norm(c.manufacturer)} ${norm(c.model)}`, type: c.type, country: c.country, make: c.manufacturer }))
  .filter(c => c.type)

// Most common type per PI class, used when no similar car can be found.
const typeByClass = new Map()
for (const car of merged) {
  const cls = car.pi?.class
  if (!cls || !car.type) continue
  if (!typeByClass.has(cls)) typeByClass.set(cls, new Map())
  const counts = typeByClass.get(cls)
  counts.set(car.type, (counts.get(car.type) || 0) + 1)
}
const commonTypeForClass = (cls) => {
  const counts = typeByClass.get(cls)
  if (!counts) return ''
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0]
}

// Type profiles taken from the merged roster itself, for types the scraped
// source never covered.
const rosterTypeProfiles = new Map()
for (const car of merged) {
  if (!car.type || !car.stats) continue
  if (STAT_KEYS.every(k => !car.stats[k])) continue
  if (!rosterTypeProfiles.has(car.type)) rosterTypeProfiles.set(car.type, [])
  rosterTypeProfiles.get(car.type).push(car)
}
const rosterProfileFor = (type) => {
  const rows = rosterTypeProfiles.get(type)
  if (!rows || !rows.length) return null
  const stats = {}
  for (const key of STAT_KEYS) stats[key] = median(rows.map(c => c.stats?.[key] ?? 0))
  return {
    piClass: mode(rows.map(c => c.pi?.class).filter(Boolean)) || 'C',
    piValue: median(rows.map(c => Number(c.pi?.value) || 0)),
    rarity: mode(rows.map(c => c.rarity).filter(Boolean)) || 'Common',
    price: median(rows.map(c => Number(c.price) || 0)),
    country: mode(rows.map(c => c.country).filter(Boolean)) || 'Unknown',
    stats,
  }
}

let appendedFromMaster = 0
let untypedFromMaster = 0
for (const car of masterCars) {
  const key = `${norm(car.make)}|${norm(car.model)}|${norm(car.year)}`
  const mm = `${norm(car.make)}|${norm(car.model)}`
  if (runtimeKeys.has(key) || runtimeMakeModels.has(mm)) continue

  // Resolve the car type from the closest car of the same marque, falling
  // back to the closest car overall and finally to the most common type of
  // the car's PI class.
  const target = `${norm(car.make)} ${norm(car.model)}`
  let sameMakeBest = null
  let sameMakeScore = 0
  let anyBest = null
  let anyScore = 0
  for (const candidate of rosterTypeIndex) {
    const score = similarity(target, candidate.key)
    if (score > anyScore) {
      anyScore = score
      anyBest = candidate
    }
    if (candidate.make === car.make && score > sameMakeScore) {
      sameMakeScore = score
      sameMakeBest = candidate
    }
  }
  let type = ''
  if (sameMakeBest && sameMakeScore >= 0.35) type = sameMakeBest.type
  else if (anyBest && anyScore >= 0.55) type = anyBest.type
  if (!type) type = commonTypeForClass(car.cls)
  if (!type) untypedFromMaster++

  const profile = profileForType(type) || rosterProfileFor(type)
  runtimeKeys.add(key)
  runtimeMakeModels.add(mm)
  merged.push({
    year: String(car.year ?? ''),
    manufacturer: fixMojibake(car.make ?? ''),
    model: fixMojibake(car.model ?? ''),
    type,
    price: profile?.price ?? 0,
    rarity: profile?.rarity ?? 'Common',
    country:
      (sameMakeBest && sameMakeBest.country !== 'Unknown' ? sameMakeBest.country : null) ||
      COUNTRY_BY_MANUFACTURER[car.make] ||
      'Unknown',
    stats: profile ? { ...profile.stats } : {},
    pi: {
      class: car.cls ?? profile?.piClass ?? 'D',
      value: Number(car.pi ?? profile?.piValue ?? 0),
    },
  })
  appendedFromMaster++
}

// Repair mojibake on every row, then deduplicate on make|model|year.
const repairedRows = merged.map(repairRow)
const seen = new Set()
const final = []
for (const car of repairedRows) {
  const key = `${norm(car.manufacturer)}|${norm(car.model)}|${norm(car.year)}`
  if (seen.has(key)) continue
  seen.add(key)
  // Last-resort country resolution for makes the source never covered.
  if (car.country === 'Unknown') {
    const mapped = COUNTRY_BY_MANUFACTURER[car.manufacturer]
    if (mapped) car.country = mapped
  }
  final.push(car)
}
const remainingBlanks = final.filter(isPlaceholder).length

console.log(`runtime cars:        ${runtimeCars.length}`)
console.log(`source cars:         ${sourceCars.length}`)
console.log(`filled from source:  ${viaSource}`)
console.log(`filled from master:  ${viaMaster}`)
console.log(`filled from profile: ${viaProfile}`)
console.log(`appended:            ${appended}`)
console.log(`appended from master:${appendedFromMaster} (untyped: ${untypedFromMaster})`)
console.log(`deduped out:         ${merged.length - final.length}`)
console.log(`final cars:          ${final.length}`)
console.log(`still blank:         ${remainingBlanks}`)
if (stillBlankNames.length) {
  console.log('\nCars with no recoverable data:')
  stillBlankNames.forEach(n => console.log(`  - ${n}`))
}

if (!DRY_RUN) {
  const output = { ...runtime, cars: final }
  const payload = JSON.stringify(output, null, 2).replace(/\n/g, '\r\n') + '\r\n'
  for (const target of RUNTIME_PATHS) {
    fs.writeFileSync(target, payload)
    console.log(`Wrote ${target}`)
  }
}
