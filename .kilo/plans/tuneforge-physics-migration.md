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
4. `PaintLab`, `hexToForzaHSB`, `ColorPickerCanvas`, `InlineColorBuilder` (tunelab App.jsx:2411-2914, 3200-3278) are ported into `page.tsx` as new components.
5. `aiTuningFallback.ts` uses `TuningCalculator` + `getTuneTypeRecommendations`. New engine must expose a compatible `getTuneTypeRecommendations(tuneType)` returning a flat `Record<string, number>` (keys like `tire-pressure-front`, `spring-rate-front`, etc.).
6. `car/[slug]/client.tsx` uses `TuningCalculator` + `getTuneTypeRecommendations` — same compatibility requirement.

## Engine API Surface (new `lib/utils/tune-engine.ts`)
- `PHYSICS` constants block (tunelab App.jsx:28-47): `freqMult` per mode, `dampRebound: 0.73`, `goldenRatio: 1.618`, `horizonDampMult: 1.0`, `casterBase: 5.0`, `casterPIScale: 900`.
- `calcTune(state)` — full port of tunelab `calcTune` (App.jsx:178-677), returning the same page-shaped object (`{ Tires, Gearing, Alignment, Springs, Antiroll Bars, Damping, Brake, Differential, Aero, Build }`).
- `getTuneTypeRecommendations(tuneType)` — flat numeric record for `aiTuningFallback`/`car/[slug]`, derived from `calcTune` output by extracting numeric values per slot.
- `TUNE_TYPES`, `TRACK_TYPES`, `TRACKS` re-exports (currently from `tuning-calculator.js` → `fh5-calculator.js`).

## Migration Steps
1. Create `lib/utils/tune-engine.ts` with `PHYSICS`, `calcTune`, `getTuneTypeRecommendations`, re-exports.
2. Update `app/tuneforge/page.tsx`:
   - Remove `// @ts-nocheck` (line 1).
   - Replace `import { buildTune } from "../../lib/utils/tune-builder.js"` with `import { calcTune, PHYSICS } from "../../lib/utils/tune-engine"`.
   - Keep `calcTune(s)` wrapper at line 1997 (now delegates to the new engine).
   - Fix line 5033 dead `calcTune(appState)` call — it is inside `handleLoadSavedTune`; ensure `appState` is fully populated before calling.
   - Port `PaintLab`, `hexToForzaHSB`, `ColorPickerCanvas`, `InlineColorBuilder` from tunelab App.jsx.
3. Update `lib/utils/aiTuningFallback.ts` to import from `tune-engine`.
4. Update `app/tuneforge/car/[slug]/client.tsx` to import from `tune-engine`.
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
- Should `PaintLab` remain a separate route or be embedded in the TuneForge output screen? (tunelab has it as a separate screen reached via `onGoToPaintLab`.) Recommend keeping as a separate screen/button in the output header, matching tunelab.
- `car/[slug]/client.tsx` currently uses FH5-style tune type names (`Grip/Race`, `Drift`, etc.). New engine's `getTuneTypeRecommendations` accepts tunelab-style IDs (`Race`, `Drift`, `Rally`, `Drag`, `Touge`, `Wangan`, `General`, `Rain`). Need a mapping layer in the client.