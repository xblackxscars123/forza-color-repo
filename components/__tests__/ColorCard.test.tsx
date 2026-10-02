import { render, screen, fireEvent } from '@testing-library/react'
import ColorCard from '@/components/color/ColorCard'
import type { CarColor } from '@/types/color'

const mockColor: CarColor = {
  make: 'Ferrari',
  model: 'F40',
  year: 1987,
  colorName: 'Rosso Corsa',
  colorType: 'Normal',
  color1: { h: 0, s: 0.8, b: 0.9 },
  color2: { h: 0, s: 0.8, b: 0.9 },
}

const mockOnSelect = jest.fn()
const mockOnToggleFavorite = jest.fn()

// jsdom has no canvas 2d context; lib/utils/swatchRenderer.ts:349 calls getContext on every
// render, which floods the suite with 'not implemented' errors. Returning null makes
// createSwatchDataUrl return an empty url, which no assertion here depends on.
jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)

describe('ColorCard', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders color information correctly', () => {
    render(
      <ColorCard
        color={mockColor}
        onSelect={mockOnSelect}
        onToggleFavorite={mockOnToggleFavorite}
        _isDarkMode={true}
      />
    )

    expect(screen.getByText('Rosso Corsa')).toBeInTheDocument()
    expect(screen.getByText('Normal')).toBeInTheDocument()
  })

  it('calls onSelect when info button is clicked', () => {
    render(
      <ColorCard
        color={mockColor}
        onSelect={mockOnSelect}
        onToggleFavorite={mockOnToggleFavorite}
        _isDarkMode={true}
      />
    )

    const infoButton = screen.getByLabelText('Learn more about Rosso Corsa')
    fireEvent.click(infoButton)

    expect(mockOnSelect).toHaveBeenCalledWith(mockColor)
  })

  it('calls onToggleFavorite when favorite button is clicked', () => {
    render(
      <ColorCard
        color={mockColor}
        onSelect={mockOnSelect}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={false}
        _isDarkMode={true}
      />
    )

    const favoriteButton = screen.getByLabelText('Add to favorites')
    fireEvent.click(favoriteButton)

    expect(mockOnToggleFavorite).toHaveBeenCalled()
  })

  it('shows correct favorite icon based on isFavorite prop', () => {
    const { rerender } = render(
      <ColorCard
        color={mockColor}
        onSelect={mockOnSelect}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={false}
        _isDarkMode={true}
      />
    )

    expect(screen.getByLabelText('Add to favorites')).toBeInTheDocument()

    rerender(
      <ColorCard
        color={mockColor}
        onSelect={mockOnSelect}
        onToggleFavorite={mockOnToggleFavorite}
        isFavorite={true}
        _isDarkMode={true}
      />
    )

    expect(screen.getByLabelText('Remove from favorites')).toBeInTheDocument()
  })

  it('applies the current root structure and interaction classes', () => {
    const { container, rerender } = render(
      <ColorCard
        color={mockColor}
        onSelect={mockOnSelect}
        onToggleFavorite={mockOnToggleFavorite}
        _isDarkMode={true}
      />
    )

    const card = container.firstChild
    expect(card).toHaveClass('group')
    expect(card).toHaveClass('flex')
    expect(card).toHaveClass('flex-col')
    expect(card).toHaveClass('hover:shadow-xl')
    expect(card).toHaveClass('active:scale-[0.98]')
    expect(card).toHaveClass('transition-transform')
    expect(card).toHaveClass('duration-100')

    expect(card).not.toHaveClass('bamboo-surface')
    expect(card).not.toHaveClass('bamboo-surface-dark')

    rerender(
      <ColorCard
        color={mockColor}
        onSelect={mockOnSelect}
        onToggleFavorite={mockOnToggleFavorite}
        _isDarkMode={false}
      />
    )

    expect(container.firstChild).toHaveClass('group')
    expect(container.firstChild).toHaveClass('flex-col')
    expect(container.firstChild).not.toHaveClass('bamboo-surface')
  })

  it('applies bamboo-button-ghost to the interactive child elements', () => {
    render(
      <ColorCard
        color={mockColor}
        onSelect={mockOnSelect}
        onToggleFavorite={mockOnToggleFavorite}
        _isDarkMode={true}
      />
    )

    const infoButton = screen.getByLabelText('Learn more about Rosso Corsa')
    expect(infoButton).toHaveClass('bamboo-button-ghost')
    expect(infoButton).toHaveClass('rounded-full')
    expect(infoButton).toHaveClass('min-w-[48px]')
    expect(infoButton).toHaveClass('min-h-[48px]')
    expect(infoButton).toHaveClass('active:scale-95')

    const favoriteButton = screen.getByLabelText('Add to favorites')
    expect(favoriteButton).toHaveClass('bamboo-button-ghost')
    expect(favoriteButton).toHaveClass('rounded-full')
    expect(favoriteButton).toHaveClass('min-w-[48px]')
    expect(favoriteButton).toHaveClass('min-h-[48px]')
    expect(favoriteButton).toHaveClass('active:scale-95')

    const swatch = screen.getByLabelText('Select color Rosso Corsa')
    expect(swatch).toHaveClass('focus-ring')
    expect(swatch).toHaveClass('cursor-pointer')
    expect(swatch).toHaveClass('relative')
    expect(swatch).toHaveClass('overflow-hidden')
  })
})
