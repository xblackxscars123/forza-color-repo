import { getMaterialModel, isDualTonePaint } from './materialModels'
import { blendDualToneFH6, ColorLayer } from './colorBlending'

const SWATCH_SIZE = 128
const SWATCH_CACHE = new Map<string, string>()

function getCacheKey(
  color1: { h: number; s: number; b: number },
  color2?: { h: number; s: number; b: number } | null,
  colorType?: string
): string {
  const c1 = `${color1.h.toFixed(3)}_${color1.s.toFixed(3)}_${color1.b.toFixed(3)}`
  const c2 = color2
    ? `${color2.h.toFixed(3)}_${color2.s.toFixed(3)}_${color2.b.toFixed(3)}`
    : 'none'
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
  intensity: number
) {
  if (intensity <= 0) return

  const flakeCount = Math.floor(width * height * 0.02 * intensity)
  ctx.fillStyle = rgbStr(flakeRgb.r, flakeRgb.g, flakeRgb.b, 0.6)

  for (let i = 0; i < flakeCount; i++) {
    const fx = x + Math.random() * width
    const fy = y + Math.random() * height * 0.7
    const size = 1 + Math.random() * 2
    const alpha = 0.2 + Math.random() * 0.5 * intensity

    ctx.fillStyle = rgbStr(flakeRgb.r, flakeRgb.g, flakeRgb.b, alpha)
    ctx.fillRect(fx, fy, size, size)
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

export function createSwatchDataUrl(
  color1: { h: number; s: number; b: number },
  color2?: { h: number; s: number; b: number } | null,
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
  const c1 = color1 || { h: 0, s: 0, b: 0 }
  const c2 = color2 || c1

  const rgb1 = hsbToRgb(c1.h, c1.s, c1.b)
  const rgb2 = hsbToRgb(c2.h, c2.s, c2.b)

  const isDualTone = isDualTonePaint(colorType)

  let baseRgb = rgb1
  if (isDualTone) {
    const blend = blendDualToneFH6(c1 as ColorLayer, c2 as ColorLayer, model.blendMode)
    const blended = hsbToRgb(blend.blended.h, blend.blended.s, blend.blended.b)
    baseRgb = blended
  }

  const x = 0
  const y = 0
  const width = SWATCH_SIZE
  const height = SWATCH_SIZE

  ctx.fillStyle = hexStr(baseRgb.r, baseRgb.g, baseRgb.b)
  ctx.fillRect(x, y, width, height)

  if (model.hasWeave) {
    drawWeavePattern(ctx, x, y, width, height, baseRgb)
  }

  const metalness = model.baseMetalness
  const roughness = model.baseRoughness

  if (metalness > 0.1) {
    drawEnvironmentReflection(ctx, x, y, width, height, metalness, baseRgb)
  }

  if (isDualTone && model.hasFlakes) {
    drawFlakeEffect(ctx, x, y, width, height, rgb2, 0.6)
  }

  const clearcoatIntensity = model.baseClearcoat * (1 - roughness)
  if (clearcoatIntensity > 0.05) {
    drawClearcoatHighlight(ctx, x, y, width, height, clearcoatIntensity, roughness)
  }

  const dataUrl = canvas.toDataURL('image/png')
  SWATCH_CACHE.set(key, dataUrl)
  return dataUrl
}
