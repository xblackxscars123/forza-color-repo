// FH5 Production Tuning Database loader
export interface FH5TuningSpecs {
  psi_front: number
  psi_rear: number
  arb_front: number
  arb_rear: number
  spring_front_target_lbs: number
  spring_rear_target_lbs: number
  rebound_front: number
  rebound_rear: number
  bump_front: number
  bump_rear: number
  differential: {
    front_accel: number
    front_decel: number
    rear_accel: number
    rear_decel: number
    center_bias: number
  }
}

export interface FH5CarEntry {
  year: number
  make: string
  model: string
  layout: string
  weight_lbs: number
  front_bias: number
  tire_f_mm: number
  tire_r_mm: number
  tuning_specs: FH5TuningSpecs
}

let tuningMap: Record<string, FH5CarEntry> | null = null

export async function loadFH5TuningMap(): Promise<Record<string, FH5CarEntry>> {
  if (tuningMap) return tuningMap
  try {
    const res = await fetch('/fh5-tuning-map.json')
    if (res.ok) {
      tuningMap = await res.json()
      return tuningMap as Record<string, FH5CarEntry>
    }
  } catch {}
  try {
    tuningMap = require('@/app/data/fh5-tuning-map.json')
    return tuningMap as Record<string, FH5CarEntry>
  } catch {}
  return {}
}

export function getFH5TuningForCar(make: string, model: string, year: string): FH5CarEntry | null {
  if (!tuningMap) return null
  const key = (make + ' ' + model + ' ' + year).toLowerCase().replace(/[^a-z0-9]+/g, '-')
  if (tuningMap[key]) return tuningMap[key]
  for (const k of Object.keys(tuningMap)) {
    if (k.includes(make.toLowerCase().replace(/[^a-z0-9]/g, '-')) && 
        k.includes(model.toLowerCase().replace(/[^a-z0-9]/g, '-').substring(0, 10))) {
      return tuningMap[k]
    }
  }
  return null
}

export function applyFH5Baseline(
  make: string, 
  model: string, 
  year: string,
  state: any
): Partial<any> | null {
  const entry = getFH5TuningForCar(make, model, year)
  if (!entry || !entry.tuning_specs) return null
  
  const specs = entry.tuning_specs
  return {
    redlineRpm: state.redlineRpm || 7000,
    weight: entry.weight_lbs || state.weight,
    _fh5Baseline: specs
  }
}
