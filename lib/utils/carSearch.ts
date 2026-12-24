/**
 * carSearch.ts - shared free-text search for the car databases.
 *
 * Queries are tokenised and matched against make, model, year and the other
 * searchable fields. A car matches a token when one of its fields contains
 * the token ("rx-7" matches "rx" and "7"), or when the concatenated fields
 * contain it ("rx7" matches "RX-7").
 *
 * Tokens are scored, not required: "nissan 1996" finds the 1996 Nissan, and
 * a chatty query such as "forza 5 drift nissan 1996" still resolves to the
 * cars that match the most tokens instead of returning nothing.
 */

/** Lowercase, split on non-alphanumerics, drop empty parts. */
function tokenize(value: string): string[] {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
}

export interface CarSearchOptions {
  /** Fields to search, already concatenated into one string per car. */
  haystack: string
  /** Extra free-form terms for the query, e.g. "forza" or "drift". */
}

/**
 * Score one car against the query tokens.
 * Returns the number of matched tokens, or -1 when nothing matched.
 */
function scoreCar(queryTokens: string[], haystack: string): number {
  if (!queryTokens.length) return 0
  const haystackTokens = tokenize(haystack)
  const compact = haystackTokens.join('')
  let matched = 0
  for (const token of queryTokens) {
    const compactToken = token.replace(/[^a-z0-9]/g, '')
    const direct = haystackTokens.some(t => t.includes(token))
    const joined = compactToken.length >= 3 && compact.includes(compactToken)
    if (direct || joined) matched++
  }
  return matched > 0 ? matched : -1
}

/**
 * Filter cars by a free-text query, keeping the best matches.
 *
 * @param cars     the list to search
 * @param query    the raw search string
 * @param haystack builds the searchable text for a car
 */
export function searchCars<T>(
  cars: T[],
  query: string,
  haystack: (car: T) => string
): T[] {
  const queryTokens = tokenize(query)
  if (!queryTokens.length) return cars

  let best = 0
  const scored: { car: T; score: number }[] = []
  for (const car of cars) {
    const score = scoreCar(queryTokens, haystack(car))
    if (score < 0) continue
    if (score > best) best = score
    scored.push({ car, score })
  }
  return scored.filter(s => s.score === best).map(s => s.car)
}

/** Searchable text for a garage roster car. */
export function garageHaystack(car: {
  manufacturer: string
  model: string
  year: string
  type: string
  rarity: string
  country: string
}): string {
  return `${car.manufacturer} ${car.model} ${car.year} ${car.type} ${car.rarity} ${car.country}`
}

/** Searchable text for a TuneForge car. */
export function tuneforgeHaystack(car: {
  make: string
  model: string
  year: string
  cls: string
  drive: string
}): string {
  return `${car.make} ${car.model} ${car.year} ${car.cls} ${car.drive}`
}
