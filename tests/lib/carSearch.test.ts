import { garageHaystack, searchCars, tuneforgeHaystack } from '@/lib/utils/carSearch'

const roster = [
  { manufacturer: 'Formula', model: 'Drift #51 Donut Media Nissan 240SX', year: '1996', type: 'Drift Cars', rarity: 'Rare', country: 'International' },
  { manufacturer: 'Nissan', model: 'Silvia K\'s', year: '1994', type: 'Sports Car', rarity: 'Epic', country: 'Japan' },
  { manufacturer: 'Mazda', model: 'RX-7 Spirit R Type-A', year: '2002', type: 'Retro Sports Cars', rarity: 'Rare', country: 'Japan' },
  { manufacturer: 'Ford', model: 'Mustang GT', year: '2018', type: 'Sports Car', rarity: 'Common', country: 'USA' },
]

describe('searchCars', () => {
  it('returns everything for an empty query', () => {
    expect(searchCars(roster, '', garageHaystack)).toHaveLength(4)
    expect(searchCars(roster, '   ', garageHaystack)).toHaveLength(4)
  })

  it('matches make, model and year together', () => {
    const hits = searchCars(roster, 'nissan 1996', garageHaystack)
    expect(hits).toHaveLength(1)
    expect(hits[0].model).toBe('Drift #51 Donut Media Nissan 240SX')
  })

  it('keeps the best match for a chatty query instead of returning nothing', () => {
    const hits = searchCars(roster, 'forza 5 drift nissan 1996', garageHaystack)
    expect(hits).toHaveLength(1)
    expect(hits[0].year).toBe('1996')
  })

  it('finds cars by model name', () => {
    const hits = searchCars(roster, 'silvia', garageHaystack)
    expect(hits).toHaveLength(1)
    expect(hits[0].manufacturer).toBe('Nissan')
  })

  it('matches hyphenated and joined model names', () => {
    expect(searchCars(roster, 'rx-7', garageHaystack)).toHaveLength(1)
    expect(searchCars(roster, 'rx7', garageHaystack)).toHaveLength(1)
    expect(searchCars(roster, 'rx 7', garageHaystack)).toHaveLength(1)
  })

  it('returns nothing when no token matches', () => {
    expect(searchCars(roster, 'lamborghini', garageHaystack)).toHaveLength(0)
  })

  it('searches the tuneforge shape too', () => {
    const cars = [
      { make: 'Nissan', model: '240SX', year: '1993', cls: 'D', drive: 'RWD' },
      { make: 'McLaren', model: '570S Coupé', year: '2015', cls: 'A', drive: 'RWD' },
    ]
    expect(searchCars(cars, 'nissan 1993', tuneforgeHaystack)).toHaveLength(1)
    expect(searchCars(cars, 'mclaren', tuneforgeHaystack)[0].model).toBe('570S Coupé')
  })
})
