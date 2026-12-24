# Plan: Suspension Diagnostic (back-calculate from in-game sliders)

## Goal
Add a diagnostic panel to Tuneforge where users enter their current in-game slider values (front/rear springs, ARBs, rebound, bump) instead of only seeing recommended values. The tool back-calculates spring frequency, pitch/roll balance, and damping ratios, then flags handling issues with status badges and a visual understeer/oversteer balance bar.

## Scope
- New component `components/tuneforge/SuspensionDiagnosticPanel.tsx` (or under `app/tuneforge/components/`).
- Pure math helpers in `lib/utils/suspensionDiagnostic.ts` with unit tests.
- Reuse existing `computeRideFrequencies`, spring unit helpers, and corner-mass derivation already used by `suspensionTravel.ts`.
- Surface in Tuneforge page (Suspension/Damping tune pages) and/or Diagnostic Lab.

## Inputs
- Front/rear spring rates (display units, converted via `parseSpringDisplayToNm`)
- Front/rear ARB values
- Front/rear rebound (0-10 click scale)
- Front/rear bump (0-10 click scale)
- Vehicle corner mass (derived from car weight + weight distribution, reuse `suspensionTravel` logic)
- Optional weight distribution % (default 50/50)

## Calculations
1. Spring frequency Hz:
   - `f = (1/(2π)) * sqrt(k / m_corner)` where k is true N/m, m_corner kg.
   - Note: existing `computeRideFrequency` uses `FORZA_FREQ_K` factor; reconcile with requested formula. Plan: expose both? Decision: implement requested formula directly with k in N/m and m in kg; keep existing helper for telemetry path unchanged.
2. Pitch & roll balance:
   - Compare front vs rear Hz; if front significantly higher (>10%) → Understeer Bias; if lower → Oversteer Bias; else Balanced.
   - ARB contribution: front/rear ARB delta added as secondary signal (front ARB stiffer → understeer).
3. Damping-to-spring ratio (ζ):
   - Bump > 75% of Rebound → "Harsh Compression" (loss of tire contact).
   - Rebound < 2×Bump → "Excessive Float" (under-damped).
   - else OK.

## Diagnostic flags
- Harsh Compression (front/rear)
- Excessive Float (front/rear)
- Rear Under-damped (rebound too low relative)
- Status badges: Balanced, Harsh Compression, Rear Under-damped, etc.

## UI
- Input grid: Front/Rear Springs, ARBs, Rebound, Bump.
- Output panel: numeric Hz front/rear, ζ front/rear, status badges.
- Visual Balance Bar: horizontal scale Understeer ← Neutral → Oversteer with marker.

## Files to change
- Add `lib/utils/suspensionDiagnostic.ts` + tests.
- Add component + wire into page.
- No changes to existing telemetry path.

## Risks
- Unit conversion: display spring units; must use `parseSpringDisplayToNm`.
- Corner mass derivation requires car data; handle missing gracefully.
- CRLF line endings preserved.

## Validation
- Unit tests for Hz, balance, damping flags.
- Type-check + lint.
