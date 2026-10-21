import type { CarColor } from '@/types'

function getColorId(color: Pick<CarColor, 'make' | 'colorName' | 'year'>): string {
  return `${color.make}-${color.colorName}-${color.year ?? 'unknown'}`
}

/**
 * Orders colors for display with the following priority:
 * 1. Featured colors first (preserves relative order among featured)
 * 2. Higher trend score descending
 * 3. Make alphabetically (ascending)
 * 4. Color name alphabetically (ascending)
 * 5. Year ascending (nulls last)
 */
export function orderColorsForDisplay(
  colors: CarColor[],
  featuredIds: Iterable<string> | Set<string>,
  trendScores: Map<string, number> = new Map()
): CarColor[] {
  const featuredSet = new Set(featuredIds)

  return [...colors].sort((a, b) => {
    const aId = getColorId(a)
    const bId = getColorId(b)
    const aFeatured = featuredSet.has(aId)
    const bFeatured = featuredSet.has(bId)

    if (aFeatured !== bFeatured) {
      return aFeatured ? -1 : 1
    }

    const aScore = trendScores.get(aId) ?? 0
    const bScore = trendScores.get(bId) ?? 0

    if (aScore !== bScore) {
      return bScore - aScore
    }

    // Tiebreak: make, then colorName, then year (nulls last)
    if (a.make !== b.make) {
      return a.make.localeCompare(b.make)
    }
    if (a.colorName !== b.colorName) {
      return a.colorName.localeCompare(b.colorName)
    }
    const aYear = a.year ?? Number.MAX_SAFE_INTEGER
    const bYear = b.year ?? Number.MAX_SAFE_INTEGER
    return aYear - bYear
  })
}