# TuneForge Audit — Calculation Accuracy Issues

Audited files: `lib/utils/tune-builder.js`, `lib/utils/tuneLimits.ts`, `lib/utils/fh5-calculator.js`, `lib/utils/fh6-calculator.js`, `lib/utils/tuning-calculator.js`, `lib/utils/aiTuningFallback.ts`, `app/tuneforge/page.tsx`, `app/tuneforge/normalize.ts`, `app/api/tuneforge/ai-tune/route.ts`

## Findings

### 1. Aero clamping mismatch
- **`lib/utils/tuneLimits.ts:41`** — `TUNE_LIMITS.aero = [100, 500]`
- **`app/tuneforge/page.tsx:2088-2089`** — `VALUE_LIMITS` also uses `{ min: 100, max: 500 }` for both Front and Rear Downforce
- Actual FH5/FH6 in-game limits (per axle): Front 50–300 kg, Rear 100–400 kg
- The calculators (`fh5-calculator.js`, `fh6-calculator.js`) clamp correctly per axle, but `clampTuneRecord` and the page-level `VALUE_LIMITS` use a single shared range that is too loose for front and too tight for rear.

### 2. Brake balance clamping inconsistency
- **`lib/utils/tuneLimits.ts:24`** — `brakeBalance: [0, 100]`
- **`lib/utils/tune-builder.js:159`** — clamps to `[40, 65]` after adding drivetrain/wheel offsets
- The page-level clamp (`clampTunePages`) uses `[0, 100]`, but the builder already restricts to `[40, 65]`, which silently discards valid values from the calculator.

### 3. Gearing formula missing top gear ratio
- **`lib/utils/tune-builder.js:185-186`** — `finalDrive` is computed without an explicit top gear ratio:
  ```js
  (effectiveRedline * 0.90 * circumference_m * 3.6) / (targetKmh * 60)
  ```
- The standard formula requires dividing by the intended top gear ratio. Because `ratioN_raw` (line 188) then divides by `finalDrive`, it collapses to ~1.0, making the top gear effectively direct drive and pushing the overall ratio into final drive alone. This produces unrealistic gearboxes where top gear ≈ 1.0.

### 4. FH6 tire pressure clamp too narrow
- **`lib/utils/fh6-calculator.js:296`** — clamps to `[26.0, 34.0]`
- **`lib/utils/tuneLimits.ts:30`** — `tirePressure: [15, 50]`
- The SYSTEM_PROMPT in `ai-tune/route.ts` lists 26–34 cold as the target range, but the game slider is 15–50. The clamp prevents valid extreme tunes (e.g., drag front 45 PSI, off-road 20 PSI).

### 5. FH6 camber clamp too narrow
- **`lib/utils/fh6-calculator.js:308,312`** — clamps front to `[-2.5, -0.8]` and rear to `[-2.0, -0.5]`
- **`lib/utils/tuneLimits.ts:31`** — `camber: [-5, 0]`
- The SYSTEM_PROMPT says the effective sweet spot is −0.5 to −2.5, but the calculator prevents values outside that even when the in-game slider allows −5.0°.

### 6. Spring rate rounding inconsistency
- **`lib/utils/fh5-calculator.js:400`** and **`fh6-calculator.js:372`** — round to nearest 5 lb/in
- **`lib/utils/tune-builder.js:96-97`** — applies `balanceMod` and rounds to 1 decimal place, breaking the multiple-of-5 pattern
- **`lib/utils/tune-builder.js:100-101, 110-111`** — ARB adjustments also round to 1 decimal place, but the game slider is integer-based

### 7. Power/torque confusion in `pwr2wt`
- **`lib/utils/tune-builder.js:19`** — `torqueNm = maxTorque * 1.356`
- **`lib/utils/tune-builder.js:73`** — `pwr2wt = torqueNm / (wKg / 1000)` (Nm per ton, not hp/ton)
- Used only for `isHighPower` boolean, but the variable name and threshold (600) imply power-to-weight, which is misleading and could misclassify high-torque / low-power cars.

### 8. `carData.power` set to torque
- **`lib/utils/tune-builder.js:34`** — `power: torqueNm` stores torque in Nm into the `power` field
- **`lib/utils/fh5-calculator.js:22`** and **`fh6-calculator.js:22`** — read `carData.engine?.horsepower || 400`
- The `power` option is never passed from `tune-builder.js`, so the calculators fall back to engine data or 400 hp default. If engine data is missing, the tune is based on a generic 400 hp regardless of the actual car.

### 9. `normalize.ts` has divergent physics formulas
- **`app/tuneforge/normalize.ts`** contains its own spring, damping, aero, and differential calculations that do not match `fh5-calculator.js` / `fh6-calculator.js`.
- This creates a maintenance hazard: fixes to the main calculators won't propagate here, and vice versa.

### 10. FH6 vs FH5 selection is implicit
- **`lib/utils/aiTuningFallback.ts:223`** — selects FH6 when `piValue >= 900`, else FH5
- **`lib/utils/tune-builder.js:6`** — defaults to `gameVersion = "FH6"`
- The main page has no explicit game-version selector exposed to the user, so all tunes default to FH6 physics even for FH5-era cars.

## Recommended Fixes (priority order)

1. **Gearing formula**: Add an explicit `topGearRatio` variable and include it in the `finalDrive` denominator so top gear and final drive distribute realistically.
2. **Aero limits**: Split `TUNE_LIMITS.aero` into `aeroFront` and `aeroRear` (or per-axle objects) and update `clampTuneRecord` and `VALUE_LIMITS` accordingly.
3. **Brake balance clamp**: Remove the arbitrary `[40, 65]` clamp in `tune-builder.js:159` and rely on the calculator output + `TUNE_LIMITS.brakeBalance`.
4. **FH6 pressure/camber clamps**: Widen to match `TUNE_LIMITS` (or at least to the actual in-game slider ranges) and let the tune-type presets enforce sweet spots.
5. **Spring/ARB rounding**: After balance/aggression adjustments in `tune-builder.js`, re-round springs to nearest 5 and ARBs to integers before display.
6. **`pwr2wt`**: Rename to `torqueToWeight` and document that it is torque-based, or replace with true power-to-weight if a meaningful threshold is needed.
7. **`carData.power`**: Pass the correct power (horsepower) from `tune-builder.js` into `TuningCalculator` options instead of stuffing torque into the `power` field.
8. **`normalize.ts`**: Deprecate or align its formulas with `fh5-calculator.js` / `fh6-calculator.js` to avoid drift.
9. **Game version selector**: Expose an FH5/FH6 toggle in the UI and thread it through `buildTune` → `TuningCalculator`.
