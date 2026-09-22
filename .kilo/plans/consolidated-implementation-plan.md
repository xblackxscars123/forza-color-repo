# Consolidated Implementation Plan

Combines: Mobile UX Phases 5-7 + TuneForge Physics Migration + TuneForge Physics Validation

---

## 1. Mobile UX - Phases 5-7 (Polish)

### Phase 5: Touch Targets and Interactions
- [ ] **5.1** Audit all interactive elements for 44x44px minimum
- [ ] **5.2** Add touch-action: manipulation to all buttons
- [ ] **5.3** Ensure focus-visible styles work for keyboard navigation
- [ ] **5.4** Add active/tap states for all cards/buttons

### Phase 6: Performance and Polish
- [ ] **6.1** Reduce animations on mobile (respect prefers-reduced-motion)
- [ ] **6.2** Optimize image loading (lazy load color swatches)
- [ ] **6.3** Add skeleton loaders for color grid
- [ ] **6.4** Improve scroll performance with will-change containment

### Phase 7: Footer and Secondary Navigation
- [ ] **7.1** Collapse footer links into categorized accordions on mobile
- [ ] **7.2** Add Back to top floating button on long pages

**Files to modify:**
- components/color/ColorCard.tsx - touch targets, active states
- components/color/SimpleColorGrid.tsx - skeleton loaders, lazy images
- components/color/VirtualColorGrid.tsx - will-change containment
- components/layout/Footer.tsx - accordion collapse
- app/globals.css - touch utilities, reduced motion, skeleton animations

**Status: IN PROGRESS** - Files have been modified but tasks have not been validated.

---

## 2. TuneForge Physics Migration (Completion)

### Remaining Tasks
- [ ] **M1** Remove ts-nocheck from app/tuneforge/page.tsx (line 1) - fix any new TS errors
- [x] **M2** Fix dead calcTune call at line 5034 in handleLoadSavedTune - ensure appState fully populated before calling
- [x] **M3** Port PaintLab components from tunelab:
  - PaintLabScreen (main paint browser)
  - hexToForzaHSB (converter)
  - ColorPickerCanvas (HSB picker canvas)
  - InlineColorBuilder (paint builder)
  - PaintLabErrorBoundary (error boundary)
  - Add screen state handling for paintlab view
- [ ] **M4** Run validation suite:
  - npm run type-check (must pass with ts-nocheck removed)
  - npm run lint (must pass)
  - npx ts-node test-fh6-calculator.ts (must pass)
  - npx jest tests/lib/tuneTuning.test.ts (must pass)
  - npx playwright test tests/tuneforge.spec.ts (must pass)

**Files to modify:**
- app/tuneforge/page.tsx - remove ts-nocheck, fix handleLoadSavedTune, add PaintLab components
- lib/utils/tune-engine.ts - ensure all exports correct (DONE)

---

## 3. TuneForge Physics Validation

### Validation Tasks
- [ ] **V1** Spring Rate Validation
  - Compare output against tunelab reference for known car configs
  - Test various PI classes (D through X)
  - Test various tune modes (Race, Drift, Rally, Drag, etc.)
  - Verify unit conversions (lbs/in, n/mm, kgf/mm)

- [ ] **V2** Aero Validation
  - Verify aero values are passed through correctly (not calculated)
  - Check kg to lbs conversion factor (2.205)

- [ ] **V3** All Calculation Paths Wired Up
  - Damping (critical damping ratio) - lines 178-194
  - ARB - lines 196-225
  - Alignment - lines 227-256
  - Tire Pressure - lines 258-271
  - Braking - lines 273-281
  - Differential - lines 283-299
  - Gearing - lines 301-381
  - Ride Height - lines 172-176 (hardcoded - may need physics basis)

- [ ] **V4** Integration Points Verified
  - InputScreen -> handleGenerate -> calcTune (page.tsx:4162-4200)
  - OutputScreen -> recalc on feel slider changes (page.tsx:3045-3064)
  - car/[slug]/client.tsx -> calculateTune (client.tsx:227-329)
  - aiTuningFallback.ts -> getTuneTypeRecommendations (tune-engine.ts:519-546)

**Files to audit/modify:**
- lib/utils/tune-engine.ts - fix any formula discrepancies found
- app/tuneforge/page.tsx - verify integration paths
- app/tuneforge/car/[slug]/client.tsx - verify integration
- lib/utils/aiTuningFallback.ts - verify integration

---

## Execution Order

### Sprint 1: TuneForge Physics Migration (Priority - unblocks validation)
1. M1: Remove ts-nocheck, fix TS errors
2. M2: Fix handleLoadSavedTune appState population (DONE)
3. M3: Port PaintLab components (DONE)
4. M4: Run full validation suite

### Sprint 2: TuneForge Physics Validation
1. V1-V4: Run comparative tests, fix discrepancies
2. Update tune-engine.ts with corrected formulas

### Sprint 3: Mobile UX Phases 5-7
1. Phase 5: Touch targets and interactions audit
2. Phase 6: Performance polish (skeleton, lazy load, reduced motion)
3. Phase 7: Footer accordion and back-to-top

---

## Validation Gates

### Must Pass Before Merge
- [ ] npm run type-check - 0 new errors (349 pre-existing in page.tsx acceptable)
- [ ] npm run lint - 0 errors
- [ ] npx ts-node test-fh6-calculator.ts - all tune values in slider ranges
- [ ] npx jest tests/lib/tuneTuning.test.ts - all tune types valid
- [ ] npx playwright test tests/tuneforge.spec.ts - page loads, generate works, results render
- [ ] Lighthouse Mobile >= 90
- [ ] CLS < 0.1
- [ ] Color grid >= 3 columns at 360px width
- [ ] All interactive elements >= 44x44px on mobile

---

## Key Files Reference

lib/utils/tune-engine.ts          # Canonical physics engine (DONE)
app/tuneforge/page.tsx            # Main calculator (NOT DONE - ts-nocheck, PaintLab wired)
app/tuneforge/PaintLab.tsx        # PaintLab port (DONE)
app/tuneforge/car/[slug]/client.tsx # Per-car calculator (DONE)
lib/utils/aiTuningFallback.ts     # AI fallback (DONE)
lib/utils/tuneLimits.ts           # Slider limits (preserved)
tests/lib/tuneTuning.test.ts      # Unit tests (DONE)
test-fh6-calculator.ts            # Integration test (DONE)
tests/tuneforge.spec.ts           # E2E test (DONE)

components/color/ColorCard.tsx      # Mobile touch targets (IN PROGRESS)
components/color/SimpleColorGrid.tsx  # Skeleton loaders (IN PROGRESS)
components/color/VirtualColorGrid.tsx # will-change (IN PROGRESS)
components/layout/Footer.tsx        # Accordion collapse (IN PROGRESS)
app/globals.css                       # Touch utilities (IN PROGRESS)

---

## Notes

- Legacy files already deleted: tune-builder.js, tuning-calculator.js, fh6-calculator.js, fh5-calculator.js, normalize.ts
- PaintLab placement decision: separate screen via button in output header (matching tunelab)
- mapTuneType location: exported from tune-engine.ts, imported by both consumers
- baseFreq formula in tune-engine.ts uses 7.35e-7 * (PI-100)^2 + 2.65 (ForzaTune-derived, recalibrated from telemetry; chosen over tunelab's 6.79e-7 * (PI-100)^2 + 2.45 because FH6 rewards softer springs)
- Spring unit conversions account for FH6 unit bug where game labels per-cm as per-mm (10x true SI)
- ts-nocheck on page.tsx line 1 blocks type-checking; 349 pre-existing TS errors documented
- PaintLab wired into page.tsx screen switching via screen == paintlab; handleGoToPaintLab sets screen correctly
- handleLoadSavedTune properly populates appState with defaults (M2 complete)
