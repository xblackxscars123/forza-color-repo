import { z } from 'zod'

export const TuneSchema = z.object({
  tires: z.object({ frontPsi: z.number(), rearPsi: z.number() }).optional(),
  alignment: z.object({
    frontCamber: z.number(),
    rearCamber: z.number(),
    frontToe: z.number(),
    rearToe: z.number(),
    caster: z.number(),
  }).optional(),
  suspension: z.object({ frontSpring: z.number(), rearSpring: z.number(), frontHeight: z.number(), rearHeight: z.number() }).optional(),
  damping: z.object({ frontRebound: z.number(), rearRebound: z.number(), frontBump: z.number(), rearBump: z.number() }).optional(),
  diff: z.object({ rearAccel: z.number(), rearDecel: z.number(), frontAccel: z.number().optional(), center: z.number().optional() }).optional(),
  gearing: z.object({ finalDrive: z.number() }).optional(),
  aero: z.object({ front: z.number(), rear: z.number() }).optional(),
  brakes: z.object({ balance: z.number(), pressure: z.number() }).optional(),
}).partial()

export type Tune = z.infer<typeof TuneSchema>

export const RANGES: Record<string, [number, number]> = {
  'tires.frontPsi': [20, 45],
  'tires.rearPsi': [18, 45],
  'alignment.frontCamber': [-2.8, 0],
  'alignment.rearCamber': [-2.8, 0],
  'alignment.frontToe': [-0.3, 0.3],
  'alignment.rearToe': [-0.3, 0.3],
  'alignment.caster': [5.5, 7.0],
  'suspension.frontSpring': [50, 2000],
  'suspension.rearSpring': [50, 2000],
  'suspension.frontHeight': [4.0, 15.0],
  'suspension.rearHeight': [4.0, 15.0],
  'damping.frontRebound': [1, 20],
  'damping.rearRebound': [1, 20],
  'damping.frontBump': [1, 20],
  'damping.rearBump': [1, 20],
  'diff.rearAccel': [0, 100],
  'diff.rearDecel': [0, 100],
  'diff.frontAccel': [0, 100],
  'diff.center': [0, 100],
  'gearing.finalDrive': [2.2, 5.5],
  'aero.front': [50, 300],
  'aero.rear': [100, 400],
  'brakes.balance': [40, 65],
  'brakes.pressure': [80, 130],
}

export function clampTune(tune: Tune): Tune {
  const out: any = {}
  for (const [path, [lo, hi]] of Object.entries(RANGES)) {
    const [a, b] = path.split('.')
    if (!tune[a as keyof Tune]) continue
    const section = { ...(tune as any)[a] }
    const key = b
    if (typeof section[key] === 'number') section[key] = Math.min(hi, Math.max(lo, section[key]))
    out[a] = section
  }
  // keep sections that may exist without ranged keys
  for (const k of Object.keys(tune)) if (!out[k]) out[k] = (tune as any)[k]
  return out as Tune
}

export function parseTuneFromText(text: string): Tune | null {
  const m = text.match(/```json\s*([\s\S]*?)```/i)
  if (!m) return null
  try {
    const raw = JSON.parse(m[1])
    const parsed = TuneSchema.safeParse(raw.tune ?? raw)
    if (!parsed.success) return null
    return clampTune(parsed.data)
  } catch {
    return null
  }
}
