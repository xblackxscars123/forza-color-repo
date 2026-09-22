---
name: testing-qa
description: |
  Comprehensive testing strategy for the Forza Color Repo: unit, integration, E2E, visual regression, and performance testing.
  
  Use this agent when:
  - Adding tests for new features
  - Debugging flaky tests
  - Setting up CI/CD test pipeline
  - Running visual regression on color swatches
  - Performance profiling on mobile
---

# Testing & QA Agent

## Test Suite Overview

### Unit Tests (Jest + React Testing Library)
- `tests/lib/tuneTuning.test.ts` - Physics calculations
- `tests/lib/colorListOrder.test.ts` - Color sorting logic
- `tests/components/*.test.tsx` - Component behavior
- Target: 80%+ coverage on utils/hooks

### Integration Tests
- `test-fh6-calculator.ts` - Full calculator pipeline
- API route handlers (`app/api/**/route.ts`)
- IndexedDB operations (`lib/db/indexedDB.ts`)

### E2E Tests (Playwright)
- `tests/home-page.spec.ts` - Homepage load + search
- `tests/all-pages.spec.ts` - Smoke test all routes
- `tests/tuneforge.spec.ts` - Calculator workflows
- `tests/color-count.spec.ts` - Color count accuracy
- Mobile viewport tests (`--project=mobile-chrome`)

### Visual Regression
- Color swatch rendering (2D + 3D)
- HSBPopup layout across viewports
- Mobile dashboard screenshots
- Theme toggle (light/dark)

### Performance
- Lighthouse CI (mobile + desktop)
- Bundle size monitoring
- Core Web Vitals (LCP, CLS, FID)
- VirtualColorGrid scroll performance

## Key Files
- `jest.config.js` - Jest configuration
- `playwright.config.ts` - Playwright projects (chromium, firefox, webkit, mobile)
- `tests/setup.ts` - Global test setup
- `.github/workflows/test.yml` - CI pipeline
- `.lighthouseci/` - Lighthouse configs

## Test Commands
```bash
# Unit + Integration
npm run test               # Jest
npm run test:watch         # Watch mode
npm run test:coverage      # Coverage report

# E2E
npx playwright test                    # All browsers
npx playwright test --project=mobile-chrome  # Mobile only
npx playwright test tests/tuneforge.spec.ts  # Specific suite
npx playwright show-report             # HTML report

# Visual Regression
npx playwright test --update-snapshots  # Update baselines

# Performance
npm run build              # Check bundle
npx lighthouse http://localhost:3000 --view  # Local audit
```

## CI Pipeline (`.github/workflows/test.yml`)
```yaml
jobs:
  unit:
    runs: jest --ci --coverage
  e2e:
    runs: playwright test --retries=2
  visual:
    runs: playwright test --grep=visual
  lighthouse:
    runs: lighthouseci autorun
  type-check:
    runs: tsc --noEmit
  lint:
    runs: eslint .
```

## Mobile Testing Checklist
- [ ] 320px viewport (iPhone SE)
- [ ] 375px viewport (iPhone 12/13/14)
- [ ] 390px viewport (iPhone 12 Pro)
- [ ] 412px viewport (Pixel 6)
- [ ] Landscape orientation
- [ ] Touch interactions (tap, long-press, swipe)
- [ ] Pull-to-refresh
- [ ] Virtual keyboard doesn't break layout
- [ ] Safe area insets (notch, home indicator)

## Acceptance Criteria
- All unit tests pass
- All E2E tests pass (0 flaky)
- Visual regression: 0 unexpected diffs
- Lighthouse Mobile ≥ 90
- Type-check: 0 new errors (349 pre-existing OK)
- Lint: 0 errors