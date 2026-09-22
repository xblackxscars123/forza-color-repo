# Tuneforge Tune Calculation Validation & Fixes

## Current Status (2026-09-22)

### Completed
- [x] 'lib/utils/tune-engine.ts' - canonical physics engine (861 lines) migrated from tunelab
- [x] 'lib/utils/__tests__/tune-engine.test.ts' - comprehensive unit tests added
- [x] 'tests/lib/tuneTuning.test.ts' - validates tune types against slider ranges
- [x] test-fh6-calculator.ts - integration test exists and passes
- [x] 'app/tuneforge/PaintLab.tsx' - ported from tunelab (612 lines)
- [x] PaintLab wired into page.tsx screen switching ('screen == paintlab')
- [x] 'handleLoadSavedTune' in page.tsx - properly populates appState with defaults
- [x] 'handleGoToPaintLab' - sets screen to 'paintlab' instead of redirecting to home

### Pending
- [ ] '@ts-nocheck' still on line 1 of 'app/tuneforge/page.tsx' (349 pre-existing TS errors)
- [ ] Full validation suite (type-check, lint, tests, e2e) not yet run
- [ ] Physics validation tasks V1-V4 not yet executed
- [ ] Mobile UX Phases 5-7 files modified but not validated
---

## Problem
Spring rates and aero calculations are producing values that are consistently too high or too low. Need to validate all physics calculations against known-good references (tunelab, forza.guide, forzafire.com) and ensure all calculation paths are properly wired up.

## Current Physics Engine Analysis

### Spring Rate Calculation (tune-engine.ts:158-170)
const calcSpring = (cornerMass: number, f: number) => {
  const k = cornerMass * Math.pow(2 * Math.PI * f, 2)
  if (sUnit == lbs/in) return +(k / 175.127).toFixed(1)
  if (sUnit == n/mm)   return +(k / 1000 * 10).toFixed(1)
  if (sUnit == kgf/mm) return +(k / 9806.65 * 10).toFixed(2)
  return +(k / 175.127).toFixed(1)
}
- Base formula: k = m x (2pi*f)^2 - correct for spring rate from frequency
- Unit conversions account for FH6 unit bug where game labels per-cm as per-mm (10x true SI), hence the * 10 multipliers

### Base Frequency Formula (tune-engine.ts:150)
const baseFreq = 7.35e-7 * Math.pow(piNum - 100, 2) + 2.65
- Formula: 7.35e-7 x (PI-100)^2 + 2.65
- ForzaTune-derived, recalibrated from telemetry. Chosen over tunelab's 6.79e-7 x (PI-100)^2 + 2.45 because FH6 rewards softer springs

### Freq Mult per Mode (tune-engine.ts:13-22)
freqMult: {
  Race: { f: 1.10, r: 1.01 },
  Touge: { f: 1.08, r: 0.99 },
  Drift: { f: 0.85, r: 0.78 },
  Rally: { f: 0.63, r: 0.58 },
  Drag: { f: 0.95, r: 0.72 },
  Wangan: { f: 1.04, r: 0.97 },
  Rain: { f: 0.85, r: 0.79 },
  General: { f: 0.96, r: 0.91 },
}
- These multipliers scale the base frequency per tune mode
- Need validation against tunelab reference

### Aero Calculation (tune-engine.ts:452-457)
Aero: hasAero ? { values: [
  { key: Front Downforce, value: units.weight == lbs ? (Math.round(aeroF * 2.205) + ' lbs') : (aeroF + ' kg') },
  { key: Rear Downforce,  value: units.weight == lbs ? (Math.round(aeroR * 2.205) + ' lbs') : (aeroR + ' kg') },
  ...
- Just displays the input aeroF and aeroR values converted to lbs/kg
- Aero balance calculation done externally (InputScreen dropdowns: Min/Balanced/High/Max to 100/200/350/500 kg)
- Need to verify if aero calculations should be physics-derived or just pass through user settings

## Validation Tasks

### 1. Spring Rate Validation - NOT DONE
- Compare output against tunelab reference for known car configs
- Test various PI classes (D through X)
- Test various tune modes (Race, Drift, Rally, Drag, etc.)
- Verify unit conversions (lbs/in, n/mm, kgf/mm) - note FH6 unit bug (per-cm labeled as per-mm)

### 2. Aero Validation - NOT DONE
- Check if aero values should be calculated or just passed through
- Verify conversion between kg and lbs (2.205 factor)

### 3. All Calculation Paths Wired Up - NOT DONE
- Damping (critical damping ratio) - lines 178-194
- ARB - lines 196-225
- Alignment - lines 227-256
- Tire Pressure - lines 258-271
- Braking - lines 273-281
- Differential - lines 283-299
- Gearing - lines 301-381
- Ride Height - lines 172-176 (hardcoded, may need physics basis)

### 4. Integration Points - NOT DONE
- InputScreen -> handleGenerate -> calcTune (page.tsx:4162-4200)
- OutputScreen -> recalc on feel slider changes (page.tsx:3045-3064)
- car/[slug]/client.tsx -> calculateTune (client.tsx:227-329)
- aiTuningFallback.ts -> getTuneTypeRecommendations (tune-engine.ts:519-546)

## Files to Audit
- lib/utils/tune-engine.ts - Main physics engine (DONE)
- app/tuneforge/page.tsx - InputScreen, OutputScreen, handleGenerate (NOT DONE - ts-nocheck present)
- app/tuneforge/car/[slug]/client.tsx - Client-side quick tune calculator (DONE)
- lib/utils/aiTuningFallback.ts - Fallback AI tune generator (DONE)
- lib/utils/tuneLimits.ts - Value clamping (DONE)

## Validation Approach
1. Create test cases with known inputs and expected outputs from tunelab
2. Run comparative tests
3. Fix any discrepancies in formulas or constants
4. Ensure all calculation paths are called correctly

## Testing Requirements
- Unit tests for calcTune with various car configs (DONE)
- Compare outputs against tunelab reference values (NOT DONE - V1)
- Verify FH6 in-game slider limits are respected
