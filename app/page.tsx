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

/**
 * Serve a lightweight color count endpoint so the client can
 * bootstrap without downloading the full 10 MB carColors.json.
 */
export async function GET() {
  const count = getColorCount()
  return new Response(JSON.stringify({ count }), {
    status: 200,
    headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=86400, stale-while-revalidate=604800' },
  })
}

export default function HomePage() {
  const colorCount = getColorCount()
  const formattedCount = colorCount.toLocaleString()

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
          codes from Forza Horizon 5, Forza Motorsport, and 275+ real-world manufacturers.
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
