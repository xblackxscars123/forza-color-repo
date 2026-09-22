# Forza Color Repo - Agent Registry

This document lists all specialized agents for the Forza Color Repo project. Each agent owns a specific domain and can be invoked for focused work.

---

## Agent Index

| Agent | Domain | Primary Use Cases |
|-------|--------|-------------------|
| `color-data-pipeline` | Color Database | Ingestion, validation, deduplication, export of 10k+ OEM paint codes |
| `tuning-calculator` | TuneForge Physics | FH6 spring/damping/ARB formulas, tune type mapping, car specs |
| `mobile-ux` | Mobile Responsive | Bottom nav, touch targets, pull-to-refresh, bottom sheets, SelectModal |
| `pbr-rendering` | 3D Paint Preview | Material models, WebGL shaders, FH6 blending, OKLab gradients |
| `community-features` | User Content | Palettes, liveries, tunes, favorites, analytics, offline sync |
| `testing-qa` | Quality Assurance | Unit/E2E/visual/perf testing, CI pipeline, mobile test matrix |

---

## Quick Reference Commands

### Color Data Pipeline
```bash
npm run validate-colors    # Validate HSB ranges + sub-ticks
npm run merge-cars         # Merge cars.json + cars2.json
npm run deduplicate        # Remove duplicates
```

### Tuning Calculator
```bash
npm run type-check         # Must pass (page.tsx has 349 pre-existing @ts-nocheck)
npm run lint               # Must pass
npx playwright test tests/tuneforge.spec.ts
npx ts-node test-fh6-calculator.ts
```

### Mobile UX
```bash
npm run dev                # Test on mobile viewport
npx playwright test tests/home-page.spec.ts --project=mobile-chrome
```

### PBR Rendering
```bash
npm run dev                # Test 3D previews
npm run build              # Check WebGL bundle size
```

### Community Features
```bash
npm run dev                # Test community features
```

### Testing & QA
```bash
npm run test               # Jest unit tests
npx playwright test        # All E2E browsers
npx playwright test --project=mobile-chrome  # Mobile only
npx lighthouse http://localhost:3000 --view  # Performance audit
```

---

## Agent Invocation Pattern

When working on a feature, invoke the relevant agent:

```
# For color database work
> Use agent color-data-pipeline to validate new OEM color imports

# For tuning physics
> Use agent tuning-calculator to update spring rate formula

# For mobile issues
> Use agent mobile-ux to fix touch target sizes on ColorCard

# For 3D rendering bugs
> Use agent pbr-rendering to fix dual-tone blending in WebGLPaintPreview

# For palette/livery features
> Use agent community-features to add palette sharing

# For test failures
> Use agent testing-qa to debug flaky tuneforge.spec.ts
```

---

## Cross-Agent Dependencies

| Feature | Primary Agent | Dependencies |
|---------|--------------|--------------|
| New paint type | `color-data-pipeline` | `pbr-rendering` (material model), `mobile-ux` (grid display) |
| Tune type mapping | `tuning-calculator` | `color-data-pipeline` (car specs) |
| Mobile color grid | `mobile-ux` | `pbr-rendering` (swatch style), `color-data-pipeline` (data) |
| Community palette | `community-features` | `mobile-ux` (save from MobileColorDash), `pbr-rendering` (preview) |

---

## Current Active Work (from plans)

1. **TuneForge Physics Migration** (1789254218485-tuneforge-physics-migration.md)
   - Create `lib/utils/tune-engine.ts` porting tunelab PHYSICS + calcTune
   - Delete legacy: `tune-builder.js`, `tuning-calculator.js`, `fh6-calculator.js`, `fh5-calculator.js`, `normalize.ts`
   - Owner: `tuning-calculator`

2. **Mobile UX Improvements** (1789375721950-mobile-ux-improvements.md)
   - Phases 1-4 complete (Navigation, Search, Grid, HSBPopup)
   - Phases 5-7 pending (Touch Targets, Performance, Footer)
   - Owner: `mobile-ux`

3. **TuneForge Physics Validation** (1789520821340-tuneforge-physics-validation.md)
   - Validate calculator output against reference tunes
   - Owner: `tuning-calculator` + `testing-qa`

---

## Key Project Files Reference

```
├── app/
│   ├── page.tsx                    # Homepage - ColorDashboardClient
│   ├── tuneforge/                  # FH6 Tuning Calculator
│   │   ├── page.tsx                # Main calculator (349 TS errors, @ts-nocheck)
│   │   ├── car/[slug]/client.tsx   # Per-car with tune type mapping
│   │   └── hooks/useCars.ts        # Car data fetching
│   ├── mobile-dash/                # Mobile-first dashboard
│   ├── community/                  # Community features
│   └── api/                        # API routes
├── components/
│   ├── color/                      # Color display components
│   │   ├── ColorCard.tsx           # Swatch + HSB + actions
│   │   ├── SimpleColorGrid.tsx     # Responsive grid (2/3/4 cols)
│   │   ├── VirtualColorGrid.tsx    # Virtualized grid
│   │   ├── HSBPopup.tsx            # Full-screen on mobile
│   │   ├── WebGLPaintPreview.tsx   # 3D preview
│   │   └── OptimizedSearchControls.tsx # Search + custom selects
│   ├── layout/
│   │   ├── Header.tsx              # Bottom sheet + mobile nav
│   │   ├── BottomNavigation.tsx    # Sticky bottom bar
│   │   └── Footer.tsx              # Collapsible on mobile
│   ├── mobile/
│   │   └── MobileColorDash.tsx     # Wheelspin harmony generator
│   └── ui/
│       ├── SelectModal.tsx         # Touch-friendly picker
│       └── BottomSheet.tsx         # Reusable modal
├── lib/
│   ├── utils/
│   │   ├── tune-engine.ts          # NEW - Core physics (to create)
│   │   ├── colorUtils.ts           # HSB↔RGB↔Hex↔OKLab
│   │   ├── forzaSubTick.ts         # 200-step quantization
│   │   ├── materialModels.ts       # Paint material definitions
│   │   ├── colorBlending.ts        # FH6 dual-tone blending
│   │   └── swatchRenderer.ts       # 2D canvas swatches
│   └── db/indexedDB.ts             # IndexedDB manager
├── hooks/
│   ├── useDeviceDetection.ts       # Mobile/tablet/desktop
│   ├── useZoomDetection.ts         # Grid zoom levels
│   └── useOfflineStorage.ts        # IndexedDB sync
└── public/
    └── carColors.json              # Production color database
```

---

## Validation Checklist (All Agents)

- [ ] `npm run type-check` passes (349 pre-existing errors in page.tsx OK)
- [ ] `npm run lint` passes
- [ ] `npm run build` succeeds
- [ ] `npx playwright test` passes (all browsers)
- [ ] Lighthouse Mobile ≥ 90
- [ ] No new TypeScript errors outside page.tsx
- [ ] Color count ≥ 10,000 in carColors.json
- [ ] All 638 cars in tunelab-cars.json produce valid tunes