import { getMaterialModel, isDualTonePaint, getPaintCategory } from './materialModels'
import { blendDualToneFH6, ColorLayer, getBlendedHSB } from './colorBlending'

const SWATCH_SIZE = 128
const SWATCH_CACHE = new Map<string, string>()

// Seeded random for consistent flake patterns across renders
function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000
  return x - Math.floor(x)
}

function getCacheKey(
  color1: { h: number; s: number; b: number } | null | undefined,
  color2?: { h: number; s: number; b: number } | null | undefined,
  colorType?: string
): string {
  const safe = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v.toFixed(3) : '0.000')
  const c1 = color1 ? `${safe(color1.h)}_${safe(color1.s)}_${safe(color1.b)}` : 'none'
  const c2 = color2 ? `${safe(color2.h)}_${safe(color2.s)}_${safe(color2.b)}` : 'none'
  const t = colorType || 'none'
  return `${c1}|${c2}|${t}`
}

function hsbToRgb(h: number, s: number, b: number): { r: number; g: number; b: number } {
  const c = b * s
  const x = c * (1 - Math.abs(((h * 6) % 2) - 1))
  const m = b - c

  let r = 0,
    g = 0,
    bl = 0

  if (h >= 0 && h < 1 / 6) {
    r = c
    g = x
    bl = 0
  } else if (h >= 1 / 6 && h < 2 / 6) {
    r = x
    g = c
    bl = 0
  } else if (h >= 2 / 6 && h < 3 / 6) {
    r = 0
    g = c
    bl = x
  } else if (h >= 3 / 6 && h < 4 / 6) {
    r = 0
    g = x
    bl = c
  } else if (h >= 4 / 6 && h < 5 / 6) {
    r = x
    g = 0
    bl = c
  } else {
    r = c
    g = 0
    bl = x
  }

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((bl + m) * 255),
  }
}

function rgbStr(r: number, g: number, b: number, a = 1): string {
  return `rgba(${r},${g},${b},${a})`
}

function hexStr(r: number, g: number, b: number): string {
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}

/**
 * Draw a curved-panel highlight simulating a 3D sphere surface under light.
 * This gives the swatch a 3D appearance with the light source at top-left.
 */
function draw3DCurvedHighlight(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  baseRgb: { r: number; g: number; b: number },
  highlightRgb: { r: number; g: number; b: number },
  isDualTone: boolean,
  roughness: number,
  metalness: number
) {
  // Create a sphere-like gradient: light from top-left, dark at bottom-right
  const cx = x + width * 0.3
  const cy = y + height * 0.3
  const radius = Math.max(width, height) * 0.75

  // For dual-tone paints, the highlight color appears in the lit area
  // and the base color appears in the shadow area — simulating view-dependent color shift
  if (isDualTone) {
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
    // Bright lit area: highlight color (color2 — the flake/specular layer)
    gradient.addColorStop(0, rgbStr(highlightRgb.r, highlightRgb.g, highlightRgb.b, 0.95))
    // Midtone: blend toward base
    gradient.addColorStop(0.4, rgbStr(
      Math.round(highlightRgb.r * 0.7 + baseRgb.r * 0.3),
      Math.round(highlightRgb.g * 0.7 + baseRgb.g * 0.3),
      Math.round(highlightRgb.b * 0.7 + baseRgb.b * 0.3),
      0.8
    ))
    // Shadow area: base color (color1 — the absorptive layer)
    gradient.addColorStop(0.75, rgbStr(baseRgb.r, baseRgb.g, baseRgb.b, 0.85))
    // Deep shadow
    gradient.addColorStop(1, rgbStr(
      Math.round(baseRgb.r * 0.5),
      Math.round(baseRgb.g * 0.5),
      Math.round(baseRgb.b * 0.5),
      0.9
    ))

    ctx.fillStyle = gradient
    ctx.fillRect(x, y, width, height)
  } else {
    // Single-tone: just a lighting gradient on the single color
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius)
    gradient.addColorStop(0, rgbStr(
      Math.min(255, Math.round(baseRgb.r * 1.3)),
      Math.min(255, Math.round(baseRgb.g * 1.3)),
      Math.min(255, Math.round(baseRgb.b * 1.3)),
      0.95
    ))
    gradient.addColorStop(0.5, rgbStr(baseRgb.r, baseRgb.g, baseRgb.b, 0.9))
    gradient.addColorStop(1, rgbStr(
      Math.round(baseRgb.r * 0.6),
      Math.round(baseRgb.g * 0.6),
      Math.round(baseRgb.b * 0.6),
      0.95
    ))

    ctx.fillStyle = gradient
    ctx.fillRect(x, y, width, height)
  }

  // Specular highlight (the glossy reflection spot)
  if (roughness < 0.6) {
    const specCx = x + width * 0.28
    const specCy = y + height * 0.22
    const specRadius = Math.min(width, height) * 0.2
    const specIntensity = Math.max(0, (1 - roughness) * (1 - metalness * 0.5))

    const specGradient = ctx.createRadialGradient(specCx, specCy, 0, specCx, specCy, specRadius)
    specGradient.addColorStop(0, rgbStr(255, 255, 255, specIntensity * 0.8))
    specGradient.addColorStop(0.5, rgbStr(255, 255, 255, specIntensity * 0.3))
    specGradient.addColorStop(1, rgbStr(255, 255, 255, 0))

    ctx.fillStyle = specGradient
    ctx.fillRect(x, y, width, height)
  }
}

function drawClearcoatHighlight(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  intensity: number,
  roughness: number
) {
  const cx = x + width * 0.35
  const cy = y + height * 0.25
  const rx = width * 0.5
  const ry = height * 0.35

  const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry))
  const alpha = Math.max(0, Math.min(1, intensity))
  const edgeAlpha = alpha * 0.1

  gradient.addColorStop(0, rgbStr(255, 255, 255, alpha))
  gradient.addColorStop(0.15, rgbStr(255, 255, 255, alpha * 0.7))
  gradient.addColorStop(0.4, rgbStr(255, 255, 255, edgeAlpha))
  gradient.addColorStop(1, rgbStr(255, 255, 255, 0))

  ctx.fillStyle = gradient
  ctx.fillRect(x, y, width, height)

  if (roughness < 0.3) {
    const sharpGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(rx, ry) * 0.4)
    sharpGradient.addColorStop(0, rgbStr(255, 255, 255, alpha * 0.9))
    sharpGradient.addColorStop(0.5, rgbStr(255, 255, 255, alpha * 0.3))
    sharpGradient.addColorStop(1, rgbStr(255, 255, 255, 0))

    ctx.globalCompositeOperation = 'screen'
    ctx.fillStyle = sharpGradient
    ctx.fillRect(x, y, width, height)
    ctx.globalCompositeOperation = 'source-over'
  }
}

function drawEnvironmentReflection(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  metalness: number,
  baseRgb: { r: number; g: number; b: number }
) {
  const topGradient = ctx.createLinearGradient(x, y, x, y + height * 0.5)
  topGradient.addColorStop(0, rgbStr(180, 200, 220, metalness * 0.3))
  topGradient.addColorStop(0.5, rgbStr(140, 160, 180, metalness * 0.1))
  topGradient.addColorStop(1, rgbStr(0, 0, 0, 0))

  ctx.fillStyle = topGradient
  ctx.fillRect(x, y, width, height * 0.5)

  const bottomGradient = ctx.createLinearGradient(x, y + height * 0.5, x, y + height)
  bottomGradient.addColorStop(0, rgbStr(0, 0, 0, 0))
  bottomGradient.addColorStop(1, rgbStr(0, 0, 0, metalness * 0.4))

  ctx.fillStyle = bottomGradient
  ctx.fillRect(x, y, width, height)
}

function drawFlakeEffect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  flakeRgb: { r: number; g: number; b: number },
  intensity: number,
  seedOffset: number = 0
) {
  if (intensity <= 0) return

  const flakeCount = Math.floor(width * height * 0.025 * intensity)
  const centerX = x + width * 0.3
  const centerY = y + height * 0.3

  for (let i = 0; i < flakeCount; i++) {
    // Use seeded random for consistent results
    const seed = seedOffset + i * 137
    const r1 = seededRandom(seed)
    const r2 = seededRandom(seed + 1000)

    // Distribute flakes more densely in the lit area (top-left)
    const angle = r1 * Math.PI * 2
    const dist = Math.sqrt(r2) * 0.7 // square root for denser center distribution
    const fx = centerX + Math.cos(angle) * dist * Math.max(width, height) * 0.5
    const fy = centerY + Math.sin(angle) * dist * Math.max(width, height) * 0.5

    // Only draw if within bounds
    if (fx < x || fx > x + width || fy < y || fy > y + height) continue

    const size = 1 + r2 * 2.5
    const alpha = 0.2 + seededRandom(seed + 2000) * 0.6 * intensity

    // Flakes are brighter in the highlight area
    const distFromCenter = Math.sqrt(
      Math.pow((fx - centerX) / (width * 0.5), 2) +
      Math.pow((fy - centerY) / (height * 0.5), 2)
    )
    const brightnessBoost = Math.max(0.5, 1 - distFromCenter * 0.8)

    ctx.fillStyle = rgbStr(
      Math.min(255, Math.round(flakeRgb.r * brightnessBoost)),
      Math.min(255, Math.round(flakeRgb.g * brightnessBoost)),
      Math.min(255, Math.round(flakeRgb.b * brightnessBoost)),
      alpha
    )
    ctx.fillRect(Math.round(fx), Math.round(fy), size, size)
  }
}

function drawWeavePattern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  baseRgb: { r: number; g: number; b: number }
) {
  const spacing = 6
  ctx.strokeStyle = rgbStr(baseRgb.r * 0.5, baseRgb.g * 0.5, baseRgb.b * 0.5, 0.4)
  ctx.lineWidth = 1

  for (let i = x; i < x + width; i += spacing) {
    ctx.beginPath()
    ctx.moveTo(i, y)
    ctx.lineTo(i, y + height)
    ctx.stroke()
  }

  for (let j = y; j < y + height; j += spacing) {
    ctx.beginPath()
    ctx.moveTo(x, j)
    ctx.lineTo(x + width, j)
    ctx.stroke()
  }

  ctx.strokeStyle = rgbStr(baseRgb.r * 0.7, baseRgb.g * 0.7, baseRgb.b * 0.7, 0.2)
  for (let i = x + spacing; i < x + width; i += spacing) {
    ctx.beginPath()
    ctx.moveTo(i, y)
    ctx.lineTo(i, y + height)
    ctx.stroke()
  }
}

/**
 * For pearlescent paints, add a subtle color-shift gradient overlay.
 * The overlay shifts from the highlight color at the top to the base color at the bottom.
 */
function drawPearlescentShift(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  baseRgb: { r: number; g: number; b: number },
  highlightRgb: { r: number; g: number; b: number }
) {
  const gradient = ctx.createLinearGradient(x, y, x, y + height)
  gradient.addColorStop(0, rgbStr(highlightRgb.r, highlightRgb.g, highlightRgb.b, 0.25))
  gradient.addColorStop(0.3, rgbStr(
    Math.round((highlightRgb.r + baseRgb.r) / 2),
    Math.round((highlightRgb.g + baseRgb.g) / 2),
    Math.round((highlightRgb.b + baseRgb.b) / 2),
    0.15
  ))
  gradient.addColorStop(0.7, rgbStr(baseRgb.r, baseRgb.g, baseRgb.b, 0.1))
  gradient.addColorStop(1, rgbStr(baseRgb.r, baseRgb.g, baseRgb.b, 0.2))

  ctx.fillStyle = gradient
  ctx.fillRect(x, y, width, height)
}

export function createSwatchDataUrl(
  color1: { h: number; s: number; b: number } | null | undefined,
  color2?: { h: number; s: number; b: number } | null | undefined,
  colorType?: string
): string {
  const key = getCacheKey(color1, color2, colorType)
  const cached = SWATCH_CACHE.get(key)
  if (cached) return cached

  const canvas = document.createElement('canvas')
  canvas.width = SWATCH_SIZE
  canvas.height = SWATCH_SIZE
  const ctx = canvas.getContext('2d')
  if (!ctx) return ''

  const model = getMaterialModel(colorType)
  const safe = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : 0)
  const c1 = color1 ? { h: safe(color1.h), s: safe(color1.s), b: safe(color1.b) } : { h: 0, s: 0, b: 0 }
  const c2 = color2 ? { h: safe(color2.h), s: safe(color2.s), b: safe(color2.b) } : c1

  const rgb1 = hsbToRgb(c1.h, c1.s, c1.b)
  const rgb2 = hsbToRgb(c2.h, c2.s, c2.b)

  const isDualTone = isDualTonePaint(colorType)
  const category = getPaintCategory(colorType)

  const x = 0
  const y = 0
  const width = SWATCH_SIZE
  const height = SWATCH_SIZE

  // ─── Step 1: Draw the 3D curved highlight (simulates sphere lighting) ───
  // For dual-tone paints, this creates a gradient from highlight color (lit area)
  // to base color (shadow area), accurately simulating view-dependent color shift.
  draw3DCurvedHighlight(
    ctx, x, y, width, height,
    rgb1, // base color appears in shadows
    rgb2, // highlight color appears in lit areas
    isDualTone,
    model.baseRoughness,
    model.baseMetalness
  )

  // ─── Step 2: Weave pattern (carbon fiber, kevlar) ───
  if (model.hasWeave) {
    drawWeavePattern(ctx, x, y, width, height, rgb1)
  }

  // ─── Step 3: Environment reflection ───
  if (model.baseMetalness > 0.1) {
    drawEnvironmentReflection(ctx, x, y, width, height, model.baseMetalness, rgb1)
  }

  // ─── Step 4: Pearlescent color-shift overlay ───
  if (category === 'pearlescent' && isDualTone) {
    drawPearlescentShift(ctx, x, y, width, height, rgb1, rgb2)
  }

  // ─── Step 5: Flake effect (metallic, metal-flake, candy) ───
  if (isDualTone && model.hasFlakes) {
    // Use a deterministic seed based on the color values for consistent placement
    const seed = Math.round(c1.h * 10000 + c1.s * 100 + c1.b * 10 + c2.h * 1000)
    drawFlakeEffect(ctx, x, y, width, height, rgb2, 0.7, seed)
  }

  // ─── Step 6: Clearcoat highlight ───
  const clearcoatIntensity = model.baseClearcoat * (1 - model.baseRoughness)
  if (clearcoatIntensity > 0.05) {
    drawClearcoatHighlight(ctx, x, y, width, height, clearcoatIntensity, model.baseRoughness)
  }

  const dataUrl = canvas.toDataURL('image/png')
  SWATCH_CACHE.set(key, dataUrl)
  return dataUrl
}
