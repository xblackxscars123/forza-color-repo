import ColorDashboardClient from '@/components/dashboard/ColorDashboardClient'
import { readFileSync, existsSync } from 'fs'
import { join } from 'path'

/**
 * Server-side: read color count at request time so crawlers get real
 * content in the initial HTML rather than a "Loading colors…" spinner.
 */
function getColorCount(): number {
  try {
    const filePath = join(process.cwd(), 'public', 'carColors.json')
    if (!existsSync(filePath)) return 38270
    const raw = readFileSync(filePath, 'utf8')
    const data = JSON.parse(raw)
    return Array.isArray(data) ? data.length : 38270
  } catch {
    return 38270
  }
}

function getManufacturerCount(): number {
  try {
    const filePath = join(process.cwd(), 'public', 'carColors.json')
    if (!existsSync(filePath)) return 0
    const raw = readFileSync(filePath, 'utf8')
    const data = JSON.parse(raw)
    if (!Array.isArray(data)) return 0
    const manufacturers = new Set<string>()
    for (let i = 0; i < data.length; i++) {
      const entry = data[i] as Record<string, unknown>
      const make = String(entry.make ?? entry.manufacturer ?? '').trim()
      if (make) manufacturers.add(make)
    }
    return manufacturers.size
  } catch {
    return 0
  }
}

export default function HomePage() {
  const colorCount = getColorCount()
  const formattedCount = colorCount.toLocaleString()
  const manufacturerCount = getManufacturerCount()
  const formattedManufacturerCount = manufacturerCount.toLocaleString()

  return (
    <>
      {/*
        Hidden but indexable static content for crawlers.
        This is real HTML in the initial server response —
        Googlebot, GPTBot, Bingbot etc. will index this text
        even if they don't execute JavaScript.
      */}
      <div
        aria-hidden="true"
        style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)', whiteSpace: 'nowrap' }}
      >
        <h1>Forza Horizon 5 Paint Color Database — {formattedCount} Colors</h1>
        <p>
          The most complete Forza color reference available. Search {formattedCount} official paint
          codes from Forza Horizon 5, Forza Motorsport, and {formattedManufacturerCount}+ real-world manufacturers.
          Find HSB values, compare metallic and metal flake paints, and copy color codes
          directly into the Forza paint shop.
        </p>
        <p>
          Includes Normal, Metal Flake, Two-Tone, Matte, Semigloss, Gloss, Carbon Fiber,
          Aluminum, and Special paint types. Supports all vehicles across Forza Horizon 5.
        </p>
      </div>

      {/* The full interactive client-side dashboard */}
      <ColorDashboardClient />
    </>
  )
}
