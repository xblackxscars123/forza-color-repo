// TuneForge canonical physics engine.
// Port of tunelab-main's PHYSICS constants + calcTune (App.jsx:28-677).
// Replaces the divergent FH6Calculator / buildTune engine so both repos
// produce identical tunes.

// Canonical bar/psi factors. The explicit .ts extension is required by the
// root-level ts-node scripts (test-fh6-calculator.ts), which load this file as an
// ES module; tsconfig enables allowImportingTsExtensions for exactly this.
import { psiToBar } from './pressureUnits.ts'
import fh5TuningMapRaw from './fh5TuningMapData.js'
const fh5TuningMap: Record<string, any> = fh5TuningMapRaw as unknown as Record<string, any>

// ─── PHYSICS CONSTANTS ────────────────────────────────────────────────────────
// FH5-baseline spring frequencies — FH6 rewards SOFTER springs than physics predicts.
// Community standard: run very soft, even minimum. Post-launch: validate and reduce freqMult if stiff.
// ARB, camber, caster, toe updated to FH6 community standards (Apr 2026).
// Base Hz formula (ForzaTune-derived, recalibrated from telemetry): 7.35e-7 × (PI-100)² + 2.65
// freqMult scales that base per mode: front / rear multipliers.
export const PHYSICS = {
  // SUSP.OS calibrated constants (empirically validated via SimHub telemetry)
  dampingCalibration: 0.00135,
  tireLoadSens: 0.15,
  tireMechScale: 0.08,
  mechBalGain: 1.8,
  mechBalTarget: 0.65,
  widthGripExp: 0.4,
  diffBiasScale: 0.14,
  brakeBiasScale: 0.20,
  arbRsScale: 240,
  freqMult: {
    Race: { f: 1.1, r: 1.01 },
    Touge: { f: 1.08, r: 0.99 },
    Drift: { f: 0.85, r: 0.78 },
    Rally: { f: 0.63, r: 0.58 },
    Drag: { f: 0.95, r: 0.72 },
    Wangan: { f: 1.04, r: 0.97 },
    Rain: { f: 0.85, r: 0.79 },
    General: { f: 0.96, r: 0.91 },
  },
  dampRebound: 0.73,
  goldenRatio: 1.618,
  horizonDampMult: 1.0,
  casterBase: 5.0,
  casterPIScale: 900,
}

// ─── TUNE TYPE MAPPING ────────────────────────────────────────────────────────
// Resolves FH5-style tune type names (used by car/[slug]/client.tsx and the
// AI fallback) to tunelab-style engine IDs consumed by calcTune.
export function mapTuneType(name: string): string {
  const n = (name || '').toLowerCase().trim()
  if (n === 'drift') return 'Drift'
  if (n === 'rally') return 'Rally'
  if (n.includes('drag')) return 'Drag'
  if (n.includes('snow') || n.includes('ice')) return 'Rain'
  if (n.includes('off') || n.includes('buggy') || n.includes('truck')) return 'Rally'
  if (n.includes('cross') || n.includes('country')) return 'Rally'
  if (
    n.includes('track') ||
    n.includes('circuit') ||
    n.includes('grip') ||
    n.includes('race') ||
    n === 'general'
  )
    return 'Race'
  if (n.includes('touge')) return 'Touge'
  if (n.includes('wangan') || n.includes('highway')) return 'Wangan'
  return 'General'
}

// ─── TRACK TYPES (re-exported from fh5-calculator for backwards compat) ───────
export const TRACK_TYPES = {
  'road-racing': {
    name: 'Road Racing',
    description: 'Paved circuits with mixed corners',
    characteristics: ['paved', 'mixed-corners', 'high-speed'],
    priority: ['handling', 'top-speed', 'braking'],
  },
  'street-scene': {
    name: 'Street Scene',
    description: 'Urban street racing with tight corners',
    characteristics: ['street', 'tight-corners', 'barriers'],
    priority: ['handling', 'acceleration', 'precision'],
  },
  'dirt-racing': {
    name: 'Dirt Racing',
    description: 'Off-road circuits on dirt surfaces',
    characteristics: ['dirt', 'loose-surface', 'jumps'],
    priority: ['traction', 'stability', 'suspension'],
  },
  'cross-country': {
    name: 'Cross Country',
    description: 'Mixed terrain with jumps and obstacles',
    characteristics: ['mixed-terrain', 'jumps', 'rough'],
    priority: ['durability', 'ground-clearance', 'traction'],
  },
  'drag-strip': {
    name: 'Drag Strip',
    description: 'Straight-line acceleration racing',
    characteristics: ['straight-line', 'launch', 'top-speed'],
    priority: ['launch', 'acceleration', 'top-speed'],
  },
  drift: {
    name: 'Drift',
    description: 'Sideways driving with style points',
    characteristics: ['style', 'oversteer', 'control'],
    priority: ['oversteer', 'control', 'angle'],
  },
  rally: {
    name: 'Rally',
    description: 'Point-to-point racing on varied surfaces',
    characteristics: ['mixed-surface', 'elevation', 'technical'],
    priority: ['adaptability', 'traction', 'stability'],
  },
  'playground-games': {
    name: 'Playground Games',
    description: 'Fun mini-games and challenges',
    characteristics: ['varied', 'fun', 'adaptable'],
    priority: ['versatility', 'handling', 'acceleration'],
  },
  eliminator: {
    name: 'The Eliminator',
    description: 'Battle royale racing across Mexico',
    characteristics: ['open-world', 'mixed-terrain', 'survival'],
    priority: ['versatility', 'durability', 'speed'],
  },
  'horizon-tour': {
    name: 'Horizon Tour',
    description: 'Cooperative championship racing',
    characteristics: ['varied', 'championship', 'team'],
    priority: ['consistency', 'reliability', 'balance'],
  },
}
export const TRACKS = TRACK_TYPES

// ─── TUNE ENGINE ──────────────────────────────────────────────────────────────
// calcTune(state) -- full port of tunelab App.jsx:178-677.
// Returns the page-shaped object consumed by page.tsx's OutputScreen.
export function calcTune(s: any) {
  const {
    tuneId,
    driveType,
    surface,
    inputDevice,
    weight,
    weightDist,
    redlineRpm,
    peakTorqueRpm,
    maxTorque,
    topspeed,
    gears,
    tireWF,
    tireWR,
    compound,
    hasAero,
    aeroF,
    aeroR,
    dragCd,
    pi,
    carClass,
    units,
    feelBalance,
    feelAggression,
    stockFd,
    stockGears,
    includeGearing,
    customFinalDrive,
    customGearRatios,
    dragDist,
    wheelbase,
    mechBalanceTarget,
    flatRide,
  } = s

  // Try to load FH5 production database baseline if car info available
  let fh5Baseline: any = null
  if (s.make && s.model && s.year) {
    const key = `${s.make} ${s.model} ${s.year}`.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    if (fh5TuningMap && fh5TuningMap[key]) {
      fh5Baseline = fh5TuningMap[key].tuning_specs
    } else if (fh5TuningMap) {
      // Try partial match
      for (const k of Object.keys(fh5TuningMap)) {
        if (k.includes(s.make.toLowerCase().replace(/[^a-z0-9]/g, '-')) && 
            k.includes(s.model.toLowerCase().replace(/[^a-z0-9]/g, '-').substring(0, 8))) {
          fh5Baseline = fh5TuningMap[k].tuning_specs
          break
        }
      }
    }
  }

  const wKg = units.weight === 'lbs' ? weight / 2.205 : weight
  const speedKmh = units.speed === 'mph' ? topspeed * 1.609 : topspeed
  const torqueNm = units.weight === 'lbs' ? maxTorque * 1.356 : maxTorque
  const pUnit = units.pressure
  const sUnit = units.springs
  const frontPct = weightDist / 100
  const rearPct = 1 - frontPct

  const cwFL = wKg * frontPct * 0.5
  const cwRL = wKg * rearPct * 0.5

  const isDrift = tuneId === 'Drift'
  const isDrag = tuneId === 'Drag'
  const isRain = tuneId === 'Rain'
  const isRally = tuneId === 'Rally' || surface === 'Dirt' || surface === 'Mixed'
  const isOffRoad = tuneId === 'Off-Road' || tuneId === 'Cross-Country'
  const isTouge = tuneId === 'Touge'
  const isWangan = tuneId === 'Wangan'
  const isFWD = driveType === 'FWD'
  const isRWD = driveType === 'RWD'
  const isAWD = driveType === 'AWD'
  const isWheel = inputDevice === 'wheel'
  const isSnow = surface === 'Snow'
  const pwr2wt = torqueNm / (wKg / 1000)

  // Aero-adjusted corner weights for speed modes (tunelab physics)
  // Downforce adds effective corner weight at speed, increasing required spring/damping rates
  // Only applies to circuit/wangan/drag/touge where aero loads are significant
  const aeroF_kg = hasAero ? aeroF : 0
  const aeroR_kg = hasAero ? aeroR : 0
  const aeroSpeedMode = !isRally && !isOffRoad && !isDrift && !isSnow
  const eff_cwFL = cwFL + (aeroSpeedMode ? aeroF_kg * frontPct * 0.5 : 0)
  const eff_cwRL = cwRL + (aeroSpeedMode ? aeroR_kg * rearPct * 0.5 : 0)

  const piNum = Math.max(100, Math.min(999, pi || 500))
  const baseFreq = 7.35e-7 * Math.pow(piNum - 100, 2) + 2.65

  const mod =
    (PHYSICS.freqMult as Record<string, { f: number; r: number }>)[tuneId] ||
    PHYSICS.freqMult.General
  const freq = { f: baseFreq * mod.f, r: baseFreq * mod.r }

  // ── FLAT-RIDE REAR FREQUENCY (SUSP.OS)
  // Derive rear Hz from front Hz + wheelbase + target speed so both axles
  // settle at the same time over a bump. Lower target speed → softer rear.
  // Only applied when wheelbase is provided and flatRide is enabled.
  if (flatRide && wheelbase && wheelbase > 0) {
    const targetSpeedMs = (topspeed > 0 ? topspeed : 200) / 3.6
    const ratio = (freq.f * wheelbase) / (2 * targetSpeedMs)
    if (ratio < 0.9) {
      freq.r = freq.f * Math.sqrt(1 - ratio * ratio * 0.3)
    }
  }

  // ── MECH BALANCE ARB SOLVING (SUSP.OS)
  // Solve rear/front ARB split to hit a mech balance target (0.55-0.65).
  // Only applied when mechBalanceTarget is provided and > 0.
  const mbTarget = mechBalanceTarget && mechBalanceTarget > 0 ? mechBalanceTarget : 0

  const dampMod = PHYSICS.horizonDampMult * (1.0 + (feelAggression - 50) / 200)

  // ── SPRING RATES
  // K = M × (2πf)²  then convert to display unit
  // FH6 UNIT BUG: game labels per-CENTIMETRE spring units as "kgf/mm" and "N/mm"
  // (10× true SI per-millimetre). lbs/in is correct imperial and NOT affected.
  // Unit-string normalisation: callers spell the spring unit six different ways
  // across this repo -- the engine's own default 'lb/in' (line ~857), the Settings
  // Seg 'n/mm' and 'kgf/mm', the display toggle's 'lbs/in' and 'N/mm' (capital N,
  // app/tuneforge/types.ts and lib/utils/springUnits.ts), and 'lbf/in' (AI prompt and
  // share/parse paths). The branches below compare case-sensitively, so 'N/mm' fell
  // through to the imperial default and printed a 5.71x-too-soft rate. Normalise once
  // here so all six spellings resolve to the same three physical units.
  const sUnitNorm = String(sUnit ?? '').trim().toLowerCase()
  const calcSpring = (cornerMass: number, f: number) => {
    const k = cornerMass * Math.pow(2 * Math.PI * f, 2) // N/m — work in SI throughout
    if (sUnitNorm === 'lb/in' || sUnitNorm === 'lbs/in' || sUnitNorm === 'lbf/in')
      return +(k / 175.127).toFixed(1)
    if (sUnitNorm === 'n/mm') return +((k / 1000) * 10).toFixed(1) // game's "N/mm" = true N/cm
    if (sUnitNorm === 'kgf/mm') return +((k / 9806.65) * 10).toFixed(2) // game's "kgf/mm" = true kgf/cm
    return +(k / 175.127).toFixed(1)
  }
  let fSpring = calcSpring(eff_cwFL, freq.f)
  let rSpring = calcSpring(eff_cwRL, freq.r)

  const balanceMod = (feelBalance - 50) / 200
  fSpring = +(fSpring * (1 + balanceMod)).toFixed(1)
  rSpring = +(rSpring * (1 - balanceMod)).toFixed(1)

  // ── RIDE HEIGHT
  // FH6 ride height in cm — slider minimum is 15.0 cm for road/race parts.
  // Community standard: 1-2 clicks above minimum for race builds.
  // Off-road/snow parts have higher minimums. Clamped to canonical [4,15] range.
  const fRideCm = isOffRoad
    ? 20.0
    : isSnow
      ? 21.0
      : isRally
        ? 19.0
        : isDrag
          ? 15.0
          : isDrift
            ? 15.3
            : isWangan
              ? 15.1
              : 15.2
  const rRideCm = isOffRoad
    ? 20.5
    : isSnow
      ? 21.5
      : isRally
        ? 19.5
        : isDrag
          ? 15.5
          : isDrift
            ? 15.2
            : isWangan
              ? 15.1
              : 15.2
  const fRide = Math.max(4, Math.min(15, fRideCm))
  const rRide = Math.max(4, Math.min(15, rRideCm))

  // ── DAMPING (critical damping ratio method)
  // Rebound ≈ 0.65–0.75 × critical, Bump ≈ 0.5–0.6 × critical
  // Use physics-scale springs (before Forza scaling) for damping calc
  // CRITICAL: damping must use TRUE physics spring rate (N/m), not the
  // display value. fSpring/rSpring are intentionally 10x true SI for
  // kgf/mm and N/mm display (FH6 mislabels per-cm as per-mm).
  // Re-deriving physics spring directly from mass+frequency avoids the
  // 10x round-trip bug that previously sent every damping value to ceiling.
  // CRITICAL: fSpringPhys uses eff_cwFL (aero-adjusted) for spring rate since
  // springs must support total load at speed. But damping uses physical mass
  // only (cwFL) — aerodynamic force is velocity-dependent and external, it
  // does not add inertia to the chassis frame under suspension stroke recoil.
  // Using eff_cwFL for damping overcooks shock stiffness on high-downforce builds.
  const fSpringPhys = eff_cwFL * Math.pow(2 * Math.PI * freq.f, 2) * (1 + balanceMod)
  const rSpringPhys = eff_cwRL * Math.pow(2 * Math.PI * freq.r, 2) * (1 - balanceMod)
  const critDampF = 2 * Math.sqrt(cwFL * fSpringPhys)
  const critDampR = 2 * Math.sqrt(cwRL * rSpringPhys)
  const dampDivF = isDrift ? 1.2 : isRally ? 1.1 : isOffRoad ? 1.0 : 1.587
  const dampDivR = isDrift ? 1.1 : isRally ? 1.0 : isOffRoad ? 0.9 : 1.529
  const fDampTot = critDampF * PHYSICS.dampRebound * 0.00101972
  const rDampTot = critDampR * PHYSICS.dampRebound * 0.00101972
  const mapDamp = (v: number) => {
    const scaled = 1 + ((20 - 1) / (13 - 1)) * (v * dampMod - 1)
    return +Math.max(1, Math.min(20, scaled * 1.02)).toFixed(1)
  }
  const fBump = mapDamp(fDampTot / (1 + dampDivF))
  const rBump = mapDamp(rDampTot / (1 + dampDivR))
  const fRebound = mapDamp(fDampTot - fDampTot / (1 + dampDivF))
  const rRebound = mapDamp(rDampTot - rDampTot / (1 + dampDivR))

  // ── ARB
  const pwr2wtNorm = Math.min(1, pwr2wt / 800)
  let fARB, rARB
  if (isDrift) {
    fARB = 10 + (feelAggression / 100) * 8
    rARB = 28 + (feelAggression / 100) * 20
  } else if (isDrag) {
    fARB = isRWD ? 35 : isAWD ? 30 : 40
    rARB = isRWD ? 50 : isAWD ? 45 : 40
  } else if (isRally) {
    fARB = isFWD ? 10 : 8
    rARB = isFWD ? 18 : isAWD ? 20 : 22
  } else if (isRain || isSnow) {
    fARB = isFWD ? 8 : 5
    rARB = isFWD ? 18 : 12
  } else {
    if (isAWD) {
      fARB = 22 + Math.round(pwr2wtNorm * 8)
      rARB = 28 + Math.round(pwr2wtNorm * 10)
    } else if (isFWD) {
      fARB = 8 + Math.round(pwr2wtNorm * 7)
      rARB = 25 + Math.round(pwr2wtNorm * 15)
    } else {
      fARB = 18 + Math.round(pwr2wtNorm * 7)
      rARB = 25 + Math.round(pwr2wtNorm * 10)
    }
  }
  // Use FH5 production database ARB values for this car when available
  if (fh5Baseline?.arb_front !== null && fh5Baseline?.arb_front !== undefined) {
    fARB = +fh5Baseline.arb_front
    rARB = +fh5Baseline.arb_rear
  }
  const arbFeel = (feelAggression - 50) / 10
  fARB = +Math.max(1, Math.min(65, fARB - arbFeel)).toFixed(1)
  rARB = +Math.max(1, Math.min(65, rARB + arbFeel)).toFixed(1)

  // Aero balance adjustment: rear-heavy downforce = rear grip advantage,
  // front ARB needs stiffening to match and prevent high-speed understeer.
  // Capped at +8 on front so it doesn't override the base setup entirely.
  // Not applied for drift/rally/offroad where aero isn't a significant factor.
  if (hasAero && aeroSpeedMode && aeroR_kg + aeroF_kg > 50) {
    const aeroImbalance = (aeroR_kg - aeroF_kg) / 200
    fARB = +Math.max(1, Math.min(65, fARB + aeroImbalance * 2)).toFixed(1)
  }

  // ── MECH BALANCE ARB ADJUSTMENT (SUSP.OS)
  // Shift ARB split to hit mech balance target. Positive = rear stiffer.
  if (mbTarget > 0) {
    const currentBalance = (fARB + rARB) > 0 ? rARB / (fARB + rARB) : 0.5
    const balanceDelta = (mbTarget - currentBalance) * PHYSICS.mechBalGain
    const arbShift = balanceDelta * PHYSICS.arbRsScale / 100
    fARB = +Math.max(1, Math.min(65, fARB - arbShift)).toFixed(1)
    rARB = +Math.max(1, Math.min(65, rARB + arbShift)).toFixed(1)
  }

  // ── ALIGNMENT
  let fCamber = isDrag
    ? 0.0
    : isSnow
      ? -0.5
      : isRain
        ? -0.8
        : isDrift
          ? +(-2.5 - (frontPct - 0.5) * 2).toFixed(1)
          : isRally
            ? -1.0
            : -1.5
  let rCamber = isDrag
    ? 0.0
    : isSnow
      ? -0.3
      : isRain
        ? -0.5
        : isDrift
          ? +(-1.2 + (frontPct - 0.5) * 1.5).toFixed(1)
          : isRally
            ? -0.8
            : -1.0
  if (isFWD) {
    fCamber = Math.max(fCamber - 0.2, -2.0)
    rCamber = Math.min(rCamber + 0.3, -0.2)
  }
  if (isRWD) {
    fCamber = Math.max(fCamber - 0.3, -2.0)
  }
  if (isAWD) {
    const avg = (fCamber + rCamber) / 2
    fCamber = +(avg - 0.1).toFixed(1)
    rCamber = +(avg + 0.1).toFixed(1)
    if (fCamber >= rCamber) rCamber = +(fCamber + 0.3).toFixed(1)
  }

  // Front tire width effect on camber and ARB (tunelab physics)
  // Wider front tires have larger contact patch, need more negative camber
  // and softer front ARB to prevent understeer from extra front grip.
  // Baseline: 225mm. Each 25mm above: -0.1° camber, -1.5 pts ARB.
  // Only applied for modes where cornering grip matters — not drag/snow.
  if (!isDrag && !isSnow) {
    const fTireW = parseFloat((tireWF || '225').toString().split(/[\/R]/)[0]) || 225
    const fWidthDelta = (fTireW - 225) / 25
    fCamber = +Math.max(-2.0, Math.min(0, fCamber + fWidthDelta * -0.1)).toFixed(1)
    fARB = +Math.max(1, Math.min(65, fARB + fWidthDelta * -1.5)).toFixed(1)
  }

  let fToe = isDrag ? 0.0 : isDrift ? 0.2 : isRally ? 0.0 : -0.1
  let rToe = isDrag ? 0.0 : isDrift ? -0.2 : isRally ? 0.1 : 0.1
  if (isFWD) {
    fToe = isDrag ? 0 : -0.1
    rToe = isDrag ? 0 : 0.2
  }
  const casterBase6 = 5.7 + (pi - 100) / 900
  const casterMult = isFWD ? 1.05 : isAWD ? 1.03 : 1.0
  const caster = isSnow
    ? 5.5
    : isDrift
      ? 6.5
      : isDrag
        ? 6.0
        : +(casterBase6 * casterMult).toFixed(1)

  // ── TIRE PRESSURE
  // psi is the source of truth for this block: every base figure below is a
  // designed psi value, and the bar output is derived from it through
  // lib/utils/pressureUnits (1 psi = 0.0689476 bar). This block used to hand-pair
  // independent psi and bar literals row by row, and the two columns disagreed:
  // ~1.2% on the large base values and up to ~45% on the small-increment rows
  // (0.5 psi was paired with 0.05 bar). The bar column is no longer hand-written.
  let fpsi = 26.5
  let rpsi = fpsi
  if (isRain || isSnow) {
    fpsi = 25.5
    rpsi = fpsi
  }
  if (isRally) {
    fpsi = 28.5
    rpsi = fpsi
  }
  if (isDrag) {
    fpsi = 29.0
    rpsi = 22.5
  }
  if (isDrift) {
    fpsi = 31.0
    rpsi = 29.0
  }
  if (compound === 'Race Slick' || compound === 'Race Semi-Slick') {
    fpsi += 1.5
    rpsi += 0.8
  }
  if (compound === 'Street' || compound === 'Stock') {
    fpsi -= 1.5
    rpsi -= 1.5
  }
  if (compound === 'Rally') {
    fpsi -= 2.0
    rpsi -= 2.0
  }
  if (compound === 'Snow') {
    fpsi -= 3.0
    rpsi -= 3.0
  }
  if (compound === 'Drag') {
    fpsi += 0.5
    rpsi -= 3.0
  }
  if (pUnit === 'bar') {
    fpsi = psiToBar(fpsi)
    rpsi = psiToBar(rpsi)
  }
  fpsi = +fpsi.toFixed(pUnit === 'bar' ? 2 : 1)
  rpsi = +rpsi.toFixed(pUnit === 'bar' ? 2 : 1)

  // ── BRAKING
  let brakeBal = isDrift ? 46 : isDrag ? 54 : isRain || isSnow ? 52 : isRally ? 54 : isRWD ? 50 : 48
  brakeBal += Math.round((frontPct - 0.5) * 20)
  if (isFWD) brakeBal += 4
  if (isRWD) brakeBal -= 3
  if (isWheel) brakeBal += 2
  brakeBal = Math.max(40, Math.min(65, brakeBal))
  const brakePressure = isDrift ? 85 : isDrag ? 115 : isRain || isSnow ? 95 : isRally ? 95 : 100
  const trailRating = isDrift ? 6 : isDrag ? 3 : isRain ? 7 : isRally ? 6 : isWheel ? 9 : 7

  // ── DIFF
  const pN = pwr2wtNorm
  const isHighPower = pwr2wt > 600
  let fAccel = 0,
    fDecel = 0,
    rAccel = 0,
    rDecel = 0,
    center = 0
  if (isFWD) {
    fAccel = isDrift ? 80 : isDrag ? 85 : isRally ? 65 : 85
    fDecel = isDrift ? 0 : isDrag ? 5 : isRally ? 10 : 0
  } else if (isRWD) {
    rAccel = isDrift ? 100 : isDrag ? 90 : isRally ? 60 : Math.round(55 + pN * 20)
    rDecel = isDrift ? 10 : isDrag ? 5 : isRally ? 20 : Math.round(10 + pN * 8)
  } else {
    fAccel = isDrift ? 30 : isDrag ? 15 : isRally ? 65 : 85
    fDecel = isDrift ? 0 : isDrag ? 5 : isRally ? 5 : 0
    rAccel = isDrift ? 85 : isDrag ? 90 : isRally ? 70 : Math.round(55 + pN * 20)
    rDecel = isDrift ? 10 : isDrag ? 5 : isRally ? 15 : Math.round(10 + pN * 5)
    center = isDrift ? 50 : isDrag ? 20 : isRally ? 55 : Math.round(70 + pN * 8)
  }

  // ── GEARING
  const dragRpmDefaults = {
    D: { red: 6500, peak: 4500 },
    C: { red: 7000, peak: 5000 },
    B: { red: 7500, peak: 5200 },
    A: { red: 8000, peak: 5500 },
    S1: { red: 8500, peak: 6000 },
    S2: { red: 9000, peak: 6500 },
    R: { red: 9500, peak: 7000 },
    X: { red: 10000, peak: 7500 },
  }
  const dragDefaults =
    isDrag && (dragRpmDefaults as Record<string, { red: number; peak: number }>)[carClass]
      ? (dragRpmDefaults as Record<string, { red: number; peak: number }>)[carClass]
      : null
  const effectiveRedline = redlineRpm > 0 ? redlineRpm : dragDefaults ? dragDefaults.red : 0
  const effectivePeakRpm = peakTorqueRpm > 0 ? peakTorqueRpm : dragDefaults ? dragDefaults.peak : 0
  const effectiveTopspeed = topspeed > 0 ? topspeed : units.speed === 'mph' ? 120 : 193
  const hasRPM = effectiveRedline > 0 && effectivePeakRpm > 0 && effectiveTopspeed > 0
  let gearingData = null
  if (includeGearing && (hasRPM || isDrag)) {
    // Honor user-applied custom gearing (e.g. from live telemetry optimization)
    if (customFinalDrive && customGearRatios && customGearRatios.length > 0) {
      const fd = Math.max(1.0, Math.min(6.0, +customFinalDrive.toFixed(2)))
      const ratios = customGearRatios
        .map((r: number) => Math.max(0.4, Math.min(6.0, +r.toFixed(2))))
        .filter((r: number, i: number, arr: number[]) => i === 0 || r < arr[i - 1] * 0.99)
      gearingData = {
        finalDrive: fd,
        ratios,
        gearsWereReduced: false,
        requestedGears: ratios.length,
      }
    } else {
    const [tw, ta, tr] = (tireWR || '275/35R19').split(/[\/R]/).map(Number)
    const sidewall_mm = tw * (ta / 100)
    const wheel_radius_mm = (tr * 25.4) / 2 + sidewall_mm
    const circumference_m = (2 * Math.PI * wheel_radius_mm) / 1000
    const topKmh = units.speed === 'mph' ? effectiveTopspeed * 1.609 : effectiveTopspeed
    let gearsWereReduced = false
    const activeGears = Math.max(2, Math.min(10, gears))
    const isTechCircuit =
      activeGears >= 6 && topKmh > 250 && (tuneId === 'Circuit' || tuneId === 'General')
    const targetFrac =
      isTouge || isSnow || (isDrag && (dragDist === 'quarter' || dragDist === 'eighth'))
        ? 0.65
        : isWangan || (isDrag && dragDist === 'top')
          ? 1.0
          : isDrift
            ? 0.7
            : isRally || isOffRoad
              ? 0.75
              : isTechCircuit
                ? 0.65
                : 0.82
    const targetKmh = topKmh * targetFrac
    const finalDrive = +Math.max(
      2.2,
      Math.min(5.5, (effectiveRedline * 0.9 * circumference_m * 3.6) / (targetKmh * 60))
    ).toFixed(2)
    const ratioN_raw =
      (effectiveRedline * 0.9 * circumference_m * 3.6) / (targetKmh * finalDrive * 60)
    const peakFrac =
      effectivePeakRpm > 0 ? Math.max(0.2, Math.min(0.9, effectivePeakRpm / effectiveRedline)) : 0.5
    let stepRatio = 0.7 + peakFrac * 0.16
    if (isTouge) stepRatio = Math.min(stepRatio + 0.04, 0.88)
    if (isWangan) stepRatio = Math.max(stepRatio - 0.04, 0.68)
    if (isDrift) stepRatio = Math.max(stepRatio - 0.06, 0.65)
    const ratioN = Math.max(0.55, Math.min(3.5, ratioN_raw))
    const ratio1_step = ratioN / Math.pow(stepRatio, activeGears - 1)
    const torqueNm2 = units.weight === 'lbs' ? maxTorque * 1.356 : maxTorque
    const mu = isAWD ? 0.9 : isRWD ? 0.82 : 0.72
    const wheelR = circumference_m / (2 * Math.PI)
    const ratio1_trac_max = (wKg * 9.81 * mu * wheelR * 2.0) / (torqueNm2 * finalDrive)
    const ratio1 = +Math.max(2.0, Math.min(4.5, Math.min(ratio1_step, ratio1_trac_max))).toFixed(2)
    const safeRatioN = +Math.max(0.55, Math.min(ratio1 * 0.88, ratioN_raw)).toFixed(2)
    const MAX_STEP = 0.895
    let effectiveGears = activeGears
    if (ratio1 > safeRatioN && safeRatioN > 0) {
      const maxSupportable = Math.max(
        2,
        Math.floor(1 + Math.log(safeRatioN / ratio1) / Math.log(MAX_STEP))
      )
      if (maxSupportable < activeGears) {
        effectiveGears = maxSupportable
        gearsWereReduced = true
      }
    }
    let spreadFactor = 1.0 + (1.0 - peakFrac) * 0.4
    if (isTouge) spreadFactor = Math.min(spreadFactor, 1.15)
    if (isWangan) spreadFactor = Math.max(spreadFactor, 1.2)
    if (isRally || isOffRoad) spreadFactor = Math.min(Math.max(spreadFactor, 1.1), 1.3)
    const ratios = Array.from({ length: effectiveGears }, (_, i) => {
      const t = i / (effectiveGears - 1)
      const adjT = t === 0 ? 0 : Math.pow(t, 1.0 / spreadFactor)
      return +(ratio1 * Math.pow(safeRatioN / ratio1, adjT)).toFixed(2)
    })
    const applyGapGuard = () => {
      for (let pass = 0; pass < 2; pass++) {
        for (let i = ratios.length - 2; i >= 0; i--) {
          const maxAllowed = +(ratios[i + 1] / MAX_STEP).toFixed(2)
          if (ratios[i] <= maxAllowed) ratios[i] = maxAllowed
        }
      }
    }
    applyGapGuard()
    const topGearKmh =
      (effectiveRedline * circumference_m * 3.6) / (ratios[ratios.length - 1] * finalDrive * 60)
    if (topGearKmh > topKmh * 1.05) {
      ratios[ratios.length - 1] = +(
        (effectiveRedline * circumference_m * 3.6) /
        (topKmh * finalDrive * 60)
      ).toFixed(2)
      applyGapGuard()
    }
    if (ratios.length > 1) {
      const step1 = (ratios[0] - ratios[1]) / ratios[0]
      if (step1 > 0.3) ratios[1] = +(ratios[0] * 0.7).toFixed(2)
    }
    gearingData = { finalDrive, ratios, gearsWereReduced, requestedGears: activeGears }
    }
  }

  const pStr = (v: number) => (pUnit === 'bar' ? `${v} bar` : `${v} psi`)
  const sStr = (v: number) => `${v} ${sUnit}`

  const diffValues = isFWD
    ? [
        { key: 'Front Accel', value: `${fAccel}%` },
        { key: 'Front Decel', value: `${fDecel}%` },
      ]
    : isRWD
      ? [
          { key: 'Rear Accel', value: `${rAccel}%` },
          { key: 'Rear Decel', value: `${rDecel}%` },
        ]
      : [
          { key: 'Front Accel', value: `${fAccel}%` },
          { key: 'Front Decel', value: `${fDecel}%` },
          { key: 'Rear Accel', value: `${rAccel}%` },
          { key: 'Rear Decel', value: `${rDecel}%` },
          { key: 'Center Balance', value: `${center}% rear` },
        ]

  const gearingValues = gearingData
    ? [
        { key: 'Final Drive', value: String(gearingData.finalDrive) },
        ...gearingData.ratios.map((r: number, i: number) => ({
          key: `${i + 1}${['st', 'nd', 'rd'][i] || 'th'} Gear`,
          value: String(r),
        })),
      ]
    : null

  return {
    Tires: {
      values: [
        { key: 'Front Pressure', value: pStr(fpsi) },
        { key: 'Rear Pressure', value: pStr(rpsi) },
        {
          key: 'Front Width',
          value: tireWF.includes('/') ? `${tireWF.replace(/mm$/, '')}` : `${tireWF}mm`,
        },
        { key: 'Rear Width', value: tireWR.includes('/') ? tireWR : tireWR + ' mm' },
        { key: 'Compound', value: compound },
      ],
      tip: isDrift
        ? 'Lower rear pressure breaks traction predictably on throttle.'
        : isRain
          ? 'Keep pressure low -- cold wet tarmac needs more contact patch.'
          : 'Adjust +/-0.5 psi front if you feel mid-corner push.',
    },

    Gearing: gearingValues
      ? {
          values: gearingValues,
          tip: gearingData!.gearsWereReduced
            ? `Used ${gearingData!.ratios.length} of ${gearingData!.requestedGears} gears -- this car's torque/speed range can't support more without gears overlapping. Final drive is most reliable.`
            : 'Final drive is most reliable. Adjust individual ratios in-game to taste.',
        }
      : null,

    Alignment: {
      values: [
        { key: 'Front Camber', value: `${fCamber.toFixed(1)}°` },
        { key: 'Rear Camber', value: `${rCamber.toFixed(1)}°` },
        { key: 'Front Toe', value: `${fToe.toFixed(1)}°` },
        { key: 'Rear Toe', value: `${rToe.toFixed(1)}°` },
        { key: 'Front Caster', value: `${caster.toFixed(1)}°` },
      ],
      tip: 'Adjust camber in 0.2 degree steps -- too much causes uneven tire wear and kills straight-line grip.',
    },

    Springs: {
      values: [
        { key: 'Front Spring', value: sStr(fSpring) },
        { key: 'Rear Spring', value: sStr(rSpring) },
     {
       key: 'Front Ride Height',
       value:
         units.weight === 'kg' ? `${fRide.toFixed(1)} cm` : `${(fRide / 2.54).toFixed(1)} in`,
     },
     {
       key: 'Rear Ride Height',
       value:
         units.weight === 'kg' ? `${rRide.toFixed(1)} cm` : `${(rRide / 2.54).toFixed(1)} in`,
     },
     {
       key: 'Front Spring Deflection',
       value: `${(9.81 / Math.pow(2 * Math.PI * freq.f, 2) * 1000).toFixed(1)} mm`,
     },
     {
       key: 'Rear Spring Deflection',
       value: `${(9.81 / Math.pow(2 * Math.PI * freq.r, 2) * 1000).toFixed(1)} mm`,
     },
   ],
   tip: isRally
        ? 'Prioritise ground clearance over aero -- ride height matters more than spring stiffness on dirt.'
        : 'Front equal to or slightly lower than rear for high-speed stability.',
    },

    'Antiroll Bars': {
      values: [
        { key: 'Front ARB', value: fARB.toFixed(1) },
        { key: 'Rear ARB', value: rARB.toFixed(1) },
      ],
      tip: 'If the car snaps on entry: soften rear ARB. If it understeers: soften front ARB.',
    },

    Damping: {
      values: [
        { key: 'Front Rebound', value: fRebound.toFixed(1) },
        { key: 'Rear Rebound', value: rRebound.toFixed(1) },
        { key: 'Front Bump', value: fBump.toFixed(1) },
        { key: 'Rear Bump', value: rBump.toFixed(1) },
      ],
      tip: 'Rebound always higher than bump. Bouncy over bumps: increase bump. Wooden feel: decrease rebound.',
    },

    Brake: {
      values: [
        { key: 'Brake Balance', value: `${brakeBal}% F` },
        { key: 'Brake Pressure', value: `${brakePressure}%` },
        { key: 'Trail Brake Rating', value: `${trailRating}/10` },
      ],
      tip: isWheel
        ? "Trail brake: gradually release as you turn in -- don't release all at once."
        : 'Under ABS: hold threshold pressure and steer -- the game manages lockup.',
    },

    Differential: {
      values: diffValues,
      tip: isDrift
        ? 'High rear accel keeps the slide going. Adjust decel for entry rotation.'
        : isDrag && isRWD && isHighPower
          ? '! High power RWD drag: if wheelie tendency, raise front ARB 5 points and lower rear ride height 0.5 cm.'
          : isDrag
            ? 'Launch tune: high rear accel for grip, low decel to avoid lockup on shifts.'
            : isFWD
              ? 'Low front accel reduces torque steer. High rear diff rotates the car on entry.'
              : 'Rear accel controls exit traction. Center balance shifts torque character.',
    },

    Aero: hasAero
      ? {
          values: [
            {
              key: 'Front Downforce',
              value: units.weight === 'lbs' ? `${Math.round(aeroF * 2.205)} lbs` : `${aeroF} kg`,
            },
            {
              key: 'Rear Downforce',
              value: units.weight === 'lbs' ? `${Math.round(aeroR * 2.205)} lbs` : `${aeroR} kg`,
            },
            { key: 'Drag Cd', value: dragCd.toFixed(2) },
            {
              key: 'Aero Balance',
              value:
                aeroF + aeroR > 0
                  ? `${Math.round((aeroF / (aeroF + aeroR)) * 100)}% F / ${Math.round((aeroR / (aeroF + aeroR)) * 100)}% R`
                  : 'N/A',
            },
          ],
          tip: isDrag
            ? 'Drag tune: minimise front downforce, run max rear for straight-line stability. Cd matters more than balance.'
            : isWangan
              ? 'High speed: raise rear downforce first for stability, match front to taste.'
              : 'Rear-heavy aero balance (40F/60R) keeps the car planted without inducing understeer. Increase rear if fast corners feel loose.',
        }
      : null,

    Build: {
      values: [
        { key: 'Priority', value: 'Tires -> Brakes -> Weight reduction -> Power' },
        { key: 'Car Note', value: 'No specific prior for this car -- using physics defaults.' },
        { key: 'Stock Gears', value: `FD${stockFd} [${(stockGears || []).join(',')}]` },
        { key: 'Tune Source', value: 'Physics-derived + car priors' },
      ],
      tip: 'Upgrade order: Tires -> Brakes -> Weight reduction -> Power. Tune sliders do not change PI.',
    },

    _priorNote: '',
  }
}

// ─── TUNE TYPES ───────────────────────────────────────────────────────────────
export const TUNE_TYPES = [
  'Circuit',
  'Rally',
  'Drift',
  'Drag',
  'Wangan',
  'Touge',
  'General',
  'Rain',
]

// Slot key mapping from calcTune's page-shaped output to the flat numeric
// record expected by aiTuningFallback.ts and car/[slug]/client.tsx.
const SLOT_MAP: Array<[RegExp, string]> = [
  [/front pressure/i, 'tire-pressure-front'],
  [/rear pressure/i, 'tire-pressure-rear'],
  [/front camber/i, 'camber-front'],
  [/rear camber/i, 'camber-rear'],
  [/front toe/i, 'toe-front'],
  [/rear toe/i, 'toe-rear'],
  [/caster/i, 'caster'],
  [/^front spring$/i, 'spring-rate-front'],
  [/^rear spring$/i, 'spring-rate-rear'],
  [/front ride height/i, 'ride-height-front'],
  [/rear ride height/i, 'ride-height-rear'],
  [/front arb/i, 'anti-roll-bar-front'],
  [/rear arb/i, 'anti-roll-bar-rear'],
  [/front rebound/i, 'damping-rebound-front'],
  [/rear rebound/i, 'damping-rebound-rear'],
  [/front bump/i, 'damping-bump-front'],
  [/rear bump/i, 'damping-bump-rear'],
  [/front accel/i, 'differential-front-accel'],
  [/front decel/i, 'differential-front-decel'],
  [/rear accel/i, 'differential-rear-accel'],
  [/rear decel/i, 'differential-rear-decel'],
  [/center balance/i, 'differential-center'],
  [/final drive/i, 'final-drive'],
  [/^\d+(?:st|nd|rd|th) gear$/i, 'gear'],
  [/front downforce/i, 'aero-front'],
  [/rear downforce/i, 'aero-rear'],
  [/brake balance/i, 'brake-balance'],
  [/brake pressure/i, 'brake-pressure'],
]

function extractNumber(value: unknown): number | null {
  if (typeof value === 'number') return value
  if (typeof value !== 'string') return null
  const m = value.match(/-?\d+\.?\d*/)
  return m ? parseFloat(m[0]) : null
}

// Flattens calcTune's page-shaped output into a numeric record keyed by
// slot name (e.g. 'tire-pressure-front', 'spring-rate-front'). Used by
// aiTuningFallback.ts and car/[slug]/client.tsx which expect a flat record.
export function getTuneTypeRecommendations(tuneType: string): Record<string, number> {
  const state = makeDefaultState(tuneType)
  const pages = calcTune(state)
  const out: Record<string, number> = {}
  const gearIdx: number[] = []
  for (const page of Object.values(pages)) {
    if (!page || typeof page !== 'object' || !Array.isArray(page.values)) continue
    for (const row of page.values) {
      const key = row.key
      const num = extractNumber(row.value)
      if (num === null) continue
      let matched = false
      for (const [re, slot] of SLOT_MAP) {
        if (re.test(key)) {
          if (slot === 'gear') {
            gearIdx.push(num)
            matched = true
            break
          }
          out[slot] = num
          matched = true
          break
        }
      }
      if (!matched && /^\d+(?:st|nd|rd|th) gear$/i.test(key)) {
        gearIdx.push(num)
      }
    }
  }
  gearIdx.forEach((v, i) => {
    out[`gear-${i + 1}`] = v
  })
  return out
}

// Build the minimal state object calcTune needs, given only a tune type.
function makeDefaultState(tuneId: string) {
  return {
    tuneId,
    driveType: 'RWD',
    surface: 'Road',
    inputDevice: 'controller',
    weight: 1500,
    weightDist: 52,
    redlineRpm: 7000,
    peakTorqueRpm: 5000,
    maxTorque: 400,
    topspeed: 250,
    gears: 6,
    tireWF: '275/35R19',
    tireWR: '275/35R19',
    compound: 'Sport',
    hasAero: true,
    aeroF: 150,
    aeroR: 150,
    dragCd: 0.3,
    pi: 700,
    carClass: 'A',
    units: { weight: 'kg', pressure: 'psi', speed: 'kmh', springs: 'lb/in' },
    feelBalance: 50,
    feelAggression: 50,
    stockFd: 3.5,
    stockGears: [3.5, 2.5, 1.8, 1.4, 1.1, 0.9],
    includeGearing: true,
    dragDist: 'quarter',
  }
}
