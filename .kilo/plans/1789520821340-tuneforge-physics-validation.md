# Tuneforge Tune Calculation Validation & Fixes

## Problem
Spring rates and aero calculations are producing values that are consistently too high or too low. Need to validate all physics calculations against known-good references (tunelab, forza.guide, forzafire.com) and ensure all calculation paths are properly wired up.

## Current Physics Engine Analysis

### Spring Rate Calculation (tune-engine.ts:158-170)
```typescript
const calcSpring = (cornerMass: number, f: number) => {
  const k = cornerMass * Math.pow(2 * Math.PI * f, 2)
  if (sUnit === 'lbs/in') return +(k / 175.127).toFixed(1)
  if (sUnit === 'n/mm')   return +(k / 1000 * 10).toFixed(1)
  if (sUnit === 'kgf/mm') return +(k / 9806.65 * 10).toFixed(2)
  return +(k / 175.127).toFixed(1)
}
```
- Base formula: `k = m × (2πf)²` - correct for spring rate from frequency
- Unit conversions need validation:
  - lbs/in: `k / 175.127` - 175.127 = conversion factor (N/m → lbs/in)? Need to verify
  - n/mm: `k / 1000 * 10` = k/100 - N/m → N/mm is /1000, then *10 = /100? 
  - kgf/mm: `k / 9806.65 * 10` = k/980.665 - N/m → kgf/mm

### Base Frequency Formula (tune-engine.ts:150)
```typescript
const baseFreq = 7.35e-7 * Math.pow(piNum - 100, 2) + 2.65
```
- Quadratic formula: 7.35e-7 × (PI-100)² + 2.65
- FH5-baseline, FH6 rewards softer springs - comment says "validate and reduce freqMult if stiff"

### Freq Mult per Mode (tune-engine.ts:13-22)
```typescript
freqMult: {
  Race:    { f: 1.10, r: 1.01 },
  Touge:   { f: 1.08, r: 0.99 },
  Drift:   { f: 0.85, r: 0.78 },
  Rally:   { f: 0.63, r: 0.58 },
  Drag:    { f: 0.95, r: 0.72 },
  Wangan:  { f: 1.04, r: 0.97 },
  Rain:    { f: 0.85, r: 0.79 },
  General: { f: 0.96, r: 0.91 },
}
```
- These multipliers scale the base frequency per tune mode
- Need validation against tunelab reference

### Aero Calculation (tune-engine.ts:452-457)
```typescript
Aero: hasAero ? { values: [
  { key: 'Front Downforce', value: units.weight === 'lbs' ? `${Math.round(aeroF * 2.205)} lbs` : `${aeroF} kg` },
  { key: 'Rear Downforce',  value: units.weight === 'lbs' ? `${Math.round(aeroR * 2.205)} lbs` : `${aeroR} kg` },
  ...
```
- Just displays the input `aeroF` and `aeroR` values converted to lbs/kg
- The actual aero balance calculation is done externally (in InputScreen from dropdowns: Min/Balanced/High/Max → 100/200/350/500 kg)
- Need to verify if aero calculations should be physics-derived or just pass through user settings

## Validation Tasks

### 1. Spring Rate Validation
- Compare output against tunelab reference implementation for known car configurations
- Test with various PI classes (D through X)
- Test with various tune modes (Race, Drift, Rally, Drag, etc.)
- Verify unit conversions (lbs/in, n/mm, kgf/mm)

### 2. Aero Validation
- Check if aero values should be calculated or just passed through
- Verify conversion between kg and lbs (2.205 factor)

### 3. Check All Calculation Paths Are Wired Up
- Damping (critical damping ratio method) - lines 178-194
- ARB - lines 196-225
- Alignment - lines 227-256
- Tire Pressure - lines 258-271
- Braking - lines 273-281
- Differential - lines 283-299
- Gearing - lines 301-381
- Ride Height - lines 172-176 (hardcoded values, may need physics basis)

### 4. Check Integration Points
- InputScreen → handleGenerate → calcTune (page.tsx:4162-4200)
- OutputScreen → recalc on feel slider changes (page.tsx:3045-3064)
- car/[slug]/client.tsx → calculateTune (client.tsx:227-329)
- aiTuningFallback.ts → getTuneTypeRecommendations (tune-engine.ts:519-546)

## Files to Audit
- `lib/utils/tune-engine.ts` - Main physics engine
- `app/tuneforge/page.tsx` - InputScreen, OutputScreen, handleGenerate
- `app/tuneforge/car/[slug]/client.tsx` - Client-side quick tune calculator
- `lib/utils/aiTuningFallback.ts` - Fallback AI tune generator
- `lib/utils/tuneLimits.ts` - Value clamping

## Validation Approach
1. Create test cases with known inputs and expected outputs from tunelab
2. Run comparative tests
3. Fix any discrepancies in formulas or constants
4. Ensure all calculation paths are called correctly

## Testing Requirements
- Unit tests for calcTune with various car configs
- Compare outputs against tunelab reference values
- Verify FH6 in-game slider limits are respected