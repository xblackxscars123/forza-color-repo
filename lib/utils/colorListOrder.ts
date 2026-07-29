import type { CarColor } from '@/types'

function getColorId(color: Pick<CarColor, 'make' | 'colorName' | 'year'>): string {
  return `${color.make}-${color.colorName}-${color.year ?? 'unknown'}`
}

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

    return aId.localeCompare(bId)
  })
}
