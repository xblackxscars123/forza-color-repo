import React from 'react'
import { render } from '@testing-library/react'
import MobileGamingOptimizer from '@/app/components/MobileGamingOptimizer'

describe('MobileGamingOptimizer', () => {
  beforeEach(() => {
    document.body.style.cssText = ''
    document.documentElement.style.cssText = ''
  })

  it('does not disable normal page scrolling on mobile', () => {
    render(<MobileGamingOptimizer deviceInfo={{ isMobile: true }} />)

    expect(document.body.style.touchAction).not.toBe('manipulation')
    expect(document.body.style.userSelect).not.toBe('none')
    expect(document.body.style.overscrollBehavior).not.toBe('none')
  })
})
