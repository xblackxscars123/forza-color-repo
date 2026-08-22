/**
 * aiTuningFallback.ts — deterministic, offline tune generator for the AI Tuning Assistant.
 *
 * Used when the external LLM is unavailable or rate-limited. Generates a physics-based
 * tune via the existing `TuningCalculator` and formats it as Markdown matching the
 * current AI assistant response shape.
 */

import { TuningCalculator } from './tuning-calculator'
import { brakeBalanceToFrontBias } from './tuneLimits'
import type { Car } from '@/types/car'

export type FallbackTuneType =
  | 'Basic (General)'
  | 'Track'
  | 'Drift'
  | 'Rally'
  | 'Drag Racing'
  | 'Off-road'
  | 'Cross-country'
  | 'Snow / Ice'
  | 'Buggy / Truck'
  | 'Grip'

const TUNE_TYPE_LABELS: Record<FallbackTuneType, string> = {
  'Basic (General)': 'Grip / General',
  Track: 'Track / Circuit',
  Drift: 'Drift',
  Rally: 'Rally',
  'Drag Racing': 'Drag Racing',
  'Off-road': 'Off-road',
  'Cross-country': 'Cross-country',
  'Snow / Ice': 'Snow / Ice',
  'Buggy / Truck': 'Buggy / Truck',
  Grip: 'Grip / General',
}

export interface AiTuningFallbackInput {
  userGoal: string
  carInfo?: string
  drivetrain?: string
  weight?: number
  power?: number
  piClass?: string
  piValue?: number
  currentTune?: Record<string, number>
  compound?: string
}

export interface AiTuningFallbackResult {
  response: string
  tuneType: FallbackTuneType
  tune: Record<string, number>
}

const GOAL_TO_TUNE_TYPE: Array<{ keywords: RegExp[]; tuneType: FallbackTuneType }> = [
  { keywords: [/\bdrift\b/i, /\bdrifting\b/i], tuneType: 'Drift' },
  { keywords: [/\btrack\b/i, /\bcircuit\b/i, /\brace\b/i, /\bracing\b/i, /\b grip\b/i, /\bgrip\b/i, /\bhandling\b/i], tuneType: 'Track' },
  { keywords: [/\brally\b/i, /\bcross-country\b/i, /\bcross country\b/i, /\boff-road\b/i, /\boffroad\b/i, /\boff road\b/i], tuneType: 'Rally' },
  { keywords: [/\bdrag\b/i, /\btop speed\b/i, /\bquarter mile\b/i, /\b1\/4 mile\b/i], tuneType: 'Drag Racing' },
  { keywords: [/\bsnow\b/i, /\bice\b/i, /\bwinter\b/i], tuneType: 'Snow / Ice' },
  { keywords: [/\bbuggy\b/i, /\btruck\b/i, /\bmud\b/i], tuneType: 'Buggy / Truck' },
  { keywords: [/\boff-road\b/i, /\boffroad\b/i, /\boff road\b/i, /\bdirt\b/i, /\bmud\b/i], tuneType: 'Off-road' },
]

const FIXIT_KEYWORDS: Array<{ keywords: RegExp[]; label: string; text: string }> = [
  {
    keywords: [/\bundersteer\b/i, /\bpush\b/i, /\bturn-in\b/i, /\bturn in\b/i],
    label: 'Fix: Understeer',
    text: 'Stiffen the **rear anti-roll bar** (+5–10), **soften front springs** slightly, add **front toe-out** (−0.2° to −0.5°), and reduce **front brake bias** by 1–2%.',
  },
  {
    keywords: [/\boversteer\b/i, /\bloose\b/i, /\bspin\b/i, /\brotation\b/i],
    label: 'Fix: Oversteer',
    text: 'Soften the **rear anti-roll bar** (−5 to −10), **stiffen front springs** slightly, reduce **rear diff accel** by 10–20%, and add a touch of **rear toe-in** (+0.1° to +0.3°).',
  },
  {
    keywords: [/\blaunch\b/i, /\bspin off the line\b/i, /\bwheels? spin\b/i, /\b traction\b/i],
    label: 'Fix: Launch',
    text: 'Raise **rear diff accel** to 60–75%, soften **rear springs** by 10–15%, and slightly **reduce throttle** on launch. For AWD, raise **centre diff rear bias** to 65–75%.',
  },
  {
    keywords: [/\bbraking\b/i, /\bstop\b/i, /\block\b/i, /\bbrake\b/i],
    label: 'Fix: Braking',
    text: 'If locking fronts, **reduce brake pressure** to 80–90% and move **brake balance rearward** (+1–2%). If rear is unstable, bias slightly **forward**.',
  },
  {
    keywords: [/\bbounce\b/i, /\bskid\b/i, /\brough\b/i, /\bbump\b/i, /\bcompliance\b/i],
    label: 'Fix: Bounce / Rough Surface',
    text: 'Soften **springs** by 10–15%, reduce **damping rebound/bump** by 1–2 clicks, and raise **ride height** by 0.3–0.6 cm.',
  },
]

function resolveTuneType(goal: string): FallbackTuneType {
  const lower = goal.toLowerCase()
  for (const entry of GOAL_TO_TUNE_TYPE) {
    if (entry.keywords.some(re => re.test(lower))) {
      return entry.tuneType
    }
  }
  return 'Basic (General)'
}

function resolveFixItText(goal: string): string | null {
  for (const entry of FIXIT_KEYWORDS) {
    if (entry.keywords.some(re => re.test(goal))) {
      return `**${entry.label}**\n\n${entry.text}`
    }
  }
  return null
}

function estimateStats(piValue?: number): Car['stats'] {
  const v = typeof piValue === 'number' ? piValue : 700
  const t = Math.max(0, Math.min(1, (v - 500) / 500))
  return {
    speed: +(5 + t * 5).toFixed(1),
    handling: +(5 + t * 5).toFixed(1),
    acceleration: +(5 + t * 5).toFixed(1),
    launch: +(5 + t * 5).toFixed(1),
    braking: +(5 + t * 5).toFixed(1),
    offroad: +(3 + t * 4).toFixed(1),
  }
}

function buildSyntheticCar(input: AiTuningFallbackInput): any {
  const weightKg = typeof input.weight === 'number' && input.weight > 0 ? input.weight : 1500
  const hp = typeof input.power === 'number' && input.power > 0 ? input.power : 400
  const drivetrain = ['FWD', 'RWD', 'AWD'].includes(input.drivetrain as string)
    ? (input.drivetrain as 'FWD' | 'RWD' | 'AWD')
    : 'RWD'
  const piClass = (input.piClass as Car['pi']['class']) || 'A'
  const piValue = typeof input.piValue === 'number' ? input.piValue : 700

  return {
    year: new Date().getFullYear().toString(),
    manufacturer: (input.carInfo || 'Unknown').split(' ').slice(0, 1)[0] || 'Unknown',
    model: input.carInfo || 'Unknown',
    type: 'Sports Car',
    price: 0,
    rarity: 'Common',
    country: '',
    stats: estimateStats(piValue),
    pi: { class: piClass, value: piValue },
    _weightKg: weightKg,
    _horsepower: hp,
    _drivetrain: drivetrain,
  }
}

function fmtNum(n: number, decimals = 0): string {
  if (Number.isInteger(n)) return String(n)
  return n.toFixed(decimals)
}

function formatTuneMarkdown(
  tuneType: FallbackTuneType,
  tune: Record<string, number>,
  carInfo?: string,
): string {
  const label = TUNE_TYPE_LABELS[tuneType] || tuneType
  const carLine = carInfo ? ` for **${carInfo}**` : ''

  const lines: string[] = []
  lines.push(`**Goal confirmed:** Generate a deterministic physics-based ${label} setup${carLine}.`)
  lines.push('')
  lines.push('**🛞 Tires**')
  lines.push(`- Front pressure: ${fmtNum(tune['tire-pressure-front'])} PSI`)
  lines.push(`- Rear pressure: ${fmtNum(tune['tire-pressure-rear'])} PSI`)
  lines.push('')
  lines.push('**📐 Alignment**')
  lines.push(`- Front camber: ${fmtNum(tune['camber-front'], 1)}°`)
  lines.push(`- Rear camber: ${fmtNum(tune['camber-rear'], 1)}°`)
  lines.push(`- Front toe: ${fmtNum(tune['toe-front'], 1)}°`)
  lines.push(`- Rear toe: ${fmtNum(tune['toe-rear'], 1)}°`)
  lines.push(`- Caster: ${fmtNum(tune.caster, 1)}°`)
  lines.push('')
  lines.push('**🔩 Suspension**')
  lines.push(`- Front springs: ${fmtNum(tune['spring-rate-front'])} lbf/in`)
  lines.push(`- Rear springs: ${fmtNum(tune['spring-rate-rear'])} lbf/in`)
  lines.push(`- Front ride height: ${fmtNum(tune['ride-height-front'], 1)} cm`)
  lines.push(`- Rear ride height: ${fmtNum(tune['ride-height-rear'], 1)} cm`)
  lines.push('')
  lines.push('**🔄 Damping**')
  lines.push(`- Front rebound: ${fmtNum(tune['damping-rebound-front'])}`)
  lines.push(`- Rear rebound: ${fmtNum(tune['damping-rebound-rear'])}`)
  lines.push(`- Front bump: ${fmtNum(tune['damping-bump-front'])}`)
  lines.push(`- Rear bump: ${fmtNum(tune['damping-bump-rear'])}`)
  lines.push('')
  lines.push('**⚙️ Differential**')
  lines.push(`- Rear accel: ${fmtNum(tune['differential-rear-accel'])}%`)
  lines.push(`- Rear decel: ${fmtNum(tune['differential-rear-decel'])}%`)
  if (tune['differential-center'] !== undefined) {
    lines.push(`- Centre diff: ${fmtNum(tune['differential-center'])}%`)
  }
  if (tune['differential-front-accel'] !== undefined) {
    lines.push(`- Front diff accel: ${fmtNum(tune['differential-front-accel'])}%`)
  }
  lines.push('')
  lines.push('**🎛️ Gearing**')
  if (tune['final-drive'] !== undefined) {
    lines.push(`- Final drive: ${fmtNum(tune['final-drive'], 2)}`)
  }
  lines.push('')
  lines.push('**🌪️ Aero**')
  lines.push(`- Front: ${fmtNum(tune['aero-front'])} kg`)
  lines.push(`- Rear: ${fmtNum(tune['aero-rear'])} kg`)
  lines.push('')
  lines.push('**🛑 Brakes**')
  const frontBias = brakeBalanceToFrontBias(tune['brake-balance'])
  lines.push(`- Balance: ${frontBias}% front (set slider to ${fmtNum(tune['brake-balance'])} in-game)`)
  lines.push(`- Pressure: ${fmtNum(tune['brake-pressure'])}%`)
  lines.push('')
  lines.push('_This setup was generated offline by the built-in TuningCalculator._')

  return lines.join('\n')
}

export function generateDeterministicTune(input: AiTuningFallbackInput): AiTuningFallbackResult {
  const tuneType = resolveTuneType(input.userGoal)
  const car = buildSyntheticCar(input)

  const gameVersion = input.piValue && input.piValue >= 900 ? 'FH6' : 'FH5'

  const calculator = new TuningCalculator(car as any, {
    weight: car._weightKg,
    frontWeight: 0.52,
    gearCount: 6,
    handlingBalance: 0,
    bumpStiffness: 60,
    springFrequency: 1.5,
    gameVersion,
    compound: input.compound || 'Sport',
  })

  const tune = calculator.getTuneTypeRecommendations(tuneType)
  const response = formatTuneMarkdown(tuneType, tune, input.carInfo)

  return { response, tuneType, tune }
}

export function generateFallbackResponse(input: AiTuningFallbackInput): string {
  const fixIt = resolveFixItText(input.userGoal)
  if (fixIt) {
    return `${fixIt}\n\n---\n\n${generateDeterministicTune(input).response}`
  }
  return generateDeterministicTune(input).response
}
