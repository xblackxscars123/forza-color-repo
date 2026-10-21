import { orderColorsForDisplay } from '@/lib/utils/colorListOrder'

describe('orderColorsForDisplay', () => {
  it('pushes featured colors to the top while preserving the rest of the list', () => {
    const colors = [
      { make: 'Ford', colorName: 'Blue', year: 2024 },
      { make: 'BMW', colorName: 'Black', year: 2024 },
      { make: 'Nissan', colorName: 'Silver', year: 2024 },
    ] as any

    const ordered = orderColorsForDisplay(colors, new Set(['BMW-Black-2024']))

    expect(ordered.map((color: any) => `${color.make}-${color.colorName}`)).toEqual([
      'BMW-Black',
      'Ford-Blue',
      'Nissan-Silver',
    ])
  })

  it('orders equal scores by make, then colorName', () => {
    const colors = [
      { make: 'Nissan', colorName: 'Silver', year: 2024 },
      { make: 'BMW', colorName: 'Black', year: 2024 },
      { make: 'Ford', colorName: 'Blue', year: 2024 },
    ] as any

    const ordered = orderColorsForDisplay(colors, new Set(), new Map())

    expect(ordered.map((c: any) => `${c.make}-${c.colorName}`)).toEqual([
      'BMW-Black',
      'Ford-Blue',
      'Nissan-Silver',
    ])
  })

  it('orders same make+colorName by year ascending, nulls last', () => {
    const colors = [
      { make: 'Ford', colorName: 'Blue', year: 2024 },
      { make: 'Ford', colorName: 'Blue', year: null },
      { make: 'Ford', colorName: 'Blue', year: 2020 },
    ] as any

    const ordered = orderColorsForDisplay(colors, new Set(), new Map())

    expect(ordered.map((c: any) => `${c.make}-${c.colorName}-${String(c.year)}`)).toEqual([
      'Ford-Blue-2020',
      'Ford-Blue-2024',
      'Ford-Blue-null',
    ])
  })

  it('featured wins over a higher-scoring non-featured color', () => {
    const colors = [
      { make: 'Ford', colorName: 'Blue', year: 2024 },
      { make: 'BMW', colorName: 'Black', year: 2024 },
    ] as any
    const scores = new Map([['BMW-Black-2024', 100]])

    const ordered = orderColorsForDisplay(colors, new Set(['Ford-Blue-2024']), scores)

    expect(ordered.map((c: any) => `${c.make}-${c.colorName}`)).toEqual([
      'Ford-Blue',
      'BMW-Black',
    ])
  })

  it('higher score wins over lower score among non-featured colors', () => {
    const colors = [
      { make: 'Ford', colorName: 'Blue', year: 2024 },
      { make: 'BMW', colorName: 'Black', year: 2024 },
    ] as any
    const scores = new Map([['Ford-Blue-2024', 10], ['BMW-Black-2024', 100]])

    const ordered = orderColorsForDisplay(colors, new Set(), scores)

    expect(ordered.map((c: any) => `${c.make}-${c.colorName}`)).toEqual([
      'BMW-Black',
      'Ford-Blue',
    ])
  })
})
