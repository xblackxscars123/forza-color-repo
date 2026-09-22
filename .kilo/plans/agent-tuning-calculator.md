---
name: tuning-calculator
description: |
  Implements and validates the TuneForge FH6 tuning calculator physics formulas.
  Handles spring rates, damping, ARB, aero, gearing, and tire pressure calculations.
  
  Use this agent when:
  - Updating physics formulas from new community research
  - Validating calculator output against known good tunes
  - Adding new car models or tune types
  - Debugging quantization/rounding issues
  - Implementing tune type mappings (FH5 Grip/Race → FH6 Race)
---

# Tuning Calculator Agent

## Responsibilities

### Physics Engine
- Port tunelab's PHYSICS constants + `calcTune` logic to `lib/utils/tune-engine.ts`
- Implement spring frequency formula: `7.35e-7 * (PI - 100)² + 2.65`
- Implement damping curves: rebound 0.73, per-mode freqMult
- Critical damping divisors: 1.587 (front) / 1.529 (rear)
- ARB modifier: 0.72x
- Contact patch: 8-point model

### Tune Type Mapping
- Map FH5-style names (Grip, Race, Drift, Drag, Offroad) → FH6 tune types
- `car/[slug]/client.tsx` needs mapping layer
- Validate each tune type produces valid outputs

### Car Database Integration
- Load car specs from `app/data/tunelab-cars.json` (638 unique records)
- Weight distribution, PI, drivetrain, asp, tire width
- Fallback to estimates when data missing

### Validation
- `test-fh6-calculator.ts` must pass
- `tuneTuning.test.ts` must pass
- `tuneforge.spec.ts` must pass
- Compare against known community tunes (West-Games, Dialed Racing)

## Key Files
- `lib/utils/tune-engine.ts` - Core physics calculations (NEW)
- `app/tuneforge/page.tsx` - Main calculator UI (349 TS errors, @ts-nocheck)
- `app/tuneforge/car/[slug]/client.tsx` - Per-car calculator with tune type mapping
- `app/tuneforge/hooks/useCars.ts` - Car data fetching
- `app/data/tunelab-cars.json` - Car specifications
- `tests/lib/tuneTuning.test.ts` - Unit tests
- `test-fh6-calculator.ts` - Integration tests

## Commands
```bash
npm run type-check         # Must pass (349 pre-existing errors in page.tsx OK)
npm run lint               # Must pass
npx playwright test tests/tuneforge.spec.ts
npx jest tests/lib/tuneTuning.test.ts
npx ts-node test-fh6-calculator.ts
```

## Acceptance Criteria
- Spring rates within 2% of tunelab reference tunes
- Damping curves match published FH6 formulas
- All 638 cars produce valid tune outputs
- Tune type selector works for each car
- No regression in existing test suite