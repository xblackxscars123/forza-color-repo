# TuneForge Physics Migration Plan

## Goal
Adopt `tunelab-main`'s `calcTune` physics as canonical for `forza-color-repo`'s TuneForge page, replacing the divergent `FH6Calculator`/`buildTune` engine so both produce identical tunes.

## Scope
- New canonical engine: `lib/utils/tune-engine.ts` (port of tunelab `PHYSICS` + `calcTune`, adapted to `Car`/`TuneData` types).
- Delete: `lib/utils/{tune-builder.js, tuning-calculator.js, fh6-calculator.js, fh5-calculator.js}`, `app/tuneforge/normalize.ts`.
- Update: `app/tuneforge/page.tsx` (remove `@ts-nocheck`, swap `buildTune` import for `calcTune`, fix dead `calcTune` call at line 5033, port `PaintLab`/color components).
- Update: `lib/utils/aiTuningFallback.ts`, `app/tuneforge/car/[slug]/client.tsx` to use the new engine.
- Update: `tests/lib/tuneTuning.test.ts`, `test-fh6-calculator.ts`, `tests/tuneforge.spec.ts` for the new API.
- Preserve: `lib/utils/tuneLimits.ts` (canonical slider ranges — keep as-is).

## Key Design Decisions
1. `calcTune` in `page.tsx` (line 1997) is a thin wrapper around `buildTune`. The new engine replaces `buildTune`; the wrapper stays but now delegates to the new engine.
2. `getCarPrior`/`CAR_PRIORS`/`BUILD_TIPS` (page.tsx:1337-1466) are page-local helpers, not part of the physics engine. Keep them in `page.tsx`.
3. `TUNE_MODES`, `TUNE_PAGES`, `INPUT_DEVICES`, `PROBLEMS`, `AI_PROVIDERS`, `LS` are page-local constants — keep in `page.tsx`.
4. **PaintLab decision (resolved):** Keep `PaintLab` as a **separate screen reached via a button in the TuneForge output header** — matching tuneforge's existing structure, not embedded inline. Port `PaintLab`, `hexToForzaHSB`, `ColorPickerCanvas`, `InlineColorBuilder` (tunelab App.jsx:2411-2914, 3200-3278) as new components in `page.tsx`. The output screen gets an `onGoToPaintLab` prop that switches `screen` to `"paintlab"`; the `PaintLabErrorBoundary` + `PaintLabScreen` render path mirrors tunelab.
5. `aiTuningFallback.ts` uses `TuningCalculator` + `getTuneTypeRecommendations`. New engine must expose a compatible `getTuneTypeRecommendations(tuneType)` returning a flat `Record<string, number>` (keys like `tire-pressure-front`, `spring-rate-front`, etc.).
6. `car/[slug]/ client.tsx` uses `TuningCalculator` + `getTuneTypeRecommendations` — same compatibility requirement.

## Engine API Surface (new `lib/utils/tune-engine.ts`)
- `PHYSICS` constants block (tunelab App.jsx:28-47): `freqMult` per mode, `dampRebound: 0.73`, `goldenRatio: 1.618`, `horizonDampMult: 1.0`, `casterBase: 5.0`, `casterPIScale: 900`.
- `calcTune(state)` — full port of tunelab `calcTune` (App.jsx:178-677), returning the same page-shaped object (`{ Tires, Gearing, Alignment, Springs, Antiroll Bars, Damping, Brake, Differential, Aero, Build }`).
- `getTuneTypeRecommendations(tuneType)` — flat numeric record for `aiTuningFallback`/`car/[slug]`, derived from `calcTune` output by extracting numeric values per slot.
- `mapTuneType(name)` — resolves FH5-style names (`Grip/Race`, `Drag Racing`, `Off-road`, `Cross-country`, `Snow / Ice`, `Buggy / Truck`, `Track`, `Rally`, `Drift`, `General`) to tunelab-style engine IDs (`Race`, `Drag`, `Off-Road`, `Cross-Country`, `Snow`, `Buggy`, `Track`, `Rally`, `Drift`, `General`). Imported by both `aiTuningFallback.ts` and `car/[slug]/client.tsx` so the two consumers can't drift apart.
- `TUNE_TYPES`, `TRACK_TYPES`, `TRACKS` re-exports (currently from `tuning-calculator.js` → `fh5-calculator.js`).

## Migration Steps
1. Create `lib/utils/tune-engine.ts` with `PHYSICS`, `calcTune`, `getTuneTypeRecommendations`, `mapTuneType`, and re-exports.
2. Update `app/tuneforge/page.tsx`:
   - Remove `// @ts-nocheck` (line 1).
   - Replace `import { buildTune } from "../../lib/utils/tune-builder.js"` with `import { calcTune, PHYSICS } from "../../lib/utils/tune-engine"`.
   - Keep `calcTune(s)` wrapper at line 1997 (now delegates to the new engine).
   - Fix line 5033 dead `calcTune(appState)` call — it is inside `handleLoadSavedTune`; ensure `appState` is fully populated before calling.
   - Port `PaintLab`, `hexToForzaHSB`, `ColorPickerCanvas`, `InlineColorBuilder` from tunelab App.jsx. Add an `onGoToPaintLab` prop to the output screen that switches `screen` to `"paintlab"`; render `PaintLabErrorBoundary` + `PaintLabScreen` at the top level of the main component when `screen === "paintlab"`.
3. Update `lib/utils/aiTuningFallback.ts` to import `getTuneTypeRecommendations` and `mapTuneType` from `tune-engine`; drop its local `_mapTuneType` indirection.
4. Update `app/tuneforge/car/[slug]/client.tsx` to import `getTuneTypeRecommendations` and `mapTuneType` from `tune-engine`; replace the `TuningCalculator` usage.
5. Delete `lib/utils/{tune-builder.js, tuning-calculator.js, fh6-calculator.js, fh5-calculator.js}` and `app/tuneforge/normalize.ts`.
6. Update `tests/lib/tuneTuning.test.ts` and `test-fh6-calculator.ts` for the new engine API.
7. Update `tests/tuneforge.spec.ts` if selectors changed.

## Validation
- `npm run type-check` (tsc --noEmit) must pass with `@ts-nocheck` removed.
- `npm run lint` must pass.
- `test-fh6-calculator.ts` (run via `npx ts-node`) must pass — all tune values within in-game slider ranges.
- `tests/lib/tuneTuning.test.ts` (jest) must pass.
- `tests/tuneforge.spec.ts` (playwright) must pass — page loads, generate button enables, results render with expected tabs.

## Open Questions
- None remaining. The two design decisions (PaintLab placement and `mapTuneType` location) are resolved:
  - **PaintLab:** separate screen reached via a button in the TuneForge output header, matching tuneforge's existing structure.
  - **`mapTuneType`:** exported from `lib/utils/tune-engine.ts`, imported by both `aiTuningFallback.ts` and `car/[slug]/client.tsx`.