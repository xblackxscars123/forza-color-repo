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
})
