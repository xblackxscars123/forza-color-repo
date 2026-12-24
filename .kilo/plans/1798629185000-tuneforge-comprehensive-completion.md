# Tuneforge Comprehensive Completion Plan

Combines outstanding Telemetry Co-Tuner, Suspension Diagnostic, Car Search/Data, Tuneforge Comprehensive (all 7 items), and repo hygiene (CRLF, ESM require, indentation) into one completion plan.

## Context

Branch `main` is clean vs origin/main. Working tree has 8 modified + 20 untracked files, none committed. Prior-session memory marks several items done (arb-car-specific ARB, suspension-diagnostic, fh5-tuning-db wiring) but they are uncommitted and some have hygiene issues.

`npm run type-check` = `tsc --noEmit`; `npm run lint` = `eslint .`; `npm run build` = `next build`. ts-node, jest, playwright all available as devDeps. No `.github/` directory exists (no CI config present).

## Verified already-done (do not re-implement; verify + test only)

| Item | Evidence | Status |
|---|---|---|
| 5.1 Damping ratios | `tune-engine.ts:39` `dampRebound: 0.73`; lines 311-339 critical-damping split gives ~0.614 rebound / 0.386 bump | Done — verify + tests |
| 5.2 Aero weight compensation | `tune-engine.ts:215-222` `eff_cwFL`/`eff_cwRL` with `aeroF_kg`/`aeroR_kg` | Done — verify + tests |
| 5.3 Diff presets by drivetrain | `tune-engine.ts:531-542` FWD/RWD/AWD branches with tune-type values | Done — verify + tests |
| 5.7 Units toggle | `tune-engine.ts:43-44` `readStoredSpringUnit`/`storeSpringUnit`; page.tsx:3149 spring unit state | Done — verify + tests |
| Car-specific ARB | `tune-engine.ts:368-372` fh5Baseline ARB override | Done — verify (manual: 2 drift cars → different ARB) |
| CoTunerPanel rendered | page.tsx:3869 inside Springs section | Done — verify placement |
| SuspensionDiagnosticPanel rendered | page.tsx:3869 inside Springs section | Done — verify placement |
| Share code encode/decode | `lib/utils/shareCode.ts:27-48` real `encodeShareCode`/`decodeShareCode` | Done — needs UI integration |

## Decisions

| Decision | Resolution |
|---|---|
| Scope | All 7 comprehensive-plan items + telemetry co-tuner + suspension diagnostic + car search/data + hygiene fixes |
| CRLF line endings | Preserve CRLF on all source files (project constraint); revert any LF-only edits |
| `require('./fh5TuningMapData')` in ESM tune-engine.ts | `module: esnext` + `moduleResolution: bundler` — replace with dynamic `import()` or `createRequire` from `module` |
| CoTunerPanel render site | Already rendered at page.tsx:3869 (Springs section); verify it doesn't break layout; optionally add Output toggle |
| WS telemetry server | No `.github/` dir exists. Create `app/api/telemetry/stream/route.ts` WS upgrade handler per plan; fallback to direct WS for LAN bridge |
| carSearch usage | Already wired in garage page + cars API route; add unit + integration tests |
| Webpack CI fix | No `.github/workflows/` exists — mark optional: create `.github/workflows/next.yml` with `npm ci` + `npm run build` only if CI desired |

## Tasks (ordered)

### 1. Repo hygiene (unblocks type-check/lint)
- [ ] 1.1 Revert LF-only edits to CRLF-constrained files: `app/data/cars-optimized.json`, `app/tuneforge/page.tsx`, `data/cars-optimized.json`, `lib/utils/tune-engine.ts`
- [ ] 1.2 Normalize indentation in `lib/utils/tune-engine.ts` and `app/tuneforge/page.tsx` (mixed tabs/spaces introduced in diffs)
- [ ] 1.3 Remove hardcoded `accent`/`green: "#38BDF8"` overrides in `app/tuneforge/page.tsx`; restore `var(--tl-*)` CSS vars
- [ ] 1.4 Fix `require('./fh5TuningMapData')` in `lib/utils/tune-engine.ts:10` for ESM compatibility (dynamic `import()` or `createRequire`)

### 2. Telemetry Co-Tuner completion (plan `1789520821340`)
- [ ] 2.1 Create `app/api/telemetry/stream/route.ts` — WS upgrade handler that proxies to bridge / forwards parsed frames
- [ ] 2.2 Add connection manager: LAN auto-discover + manual IP:port, persisted to localStorage
- [ ] 2.3 Verify `CoTunerPanel` render site at page.tsx:3869 doesn't break layout; optionally add Output-screen toggle
- [ ] 2.4 Wire `useTelemetry` to new API route instead of raw `ws://bridgeIp:bridgePort` (fallback to direct WS for LAN bridge)
- [ ] 2.5 Harden `forzaParser.ts` stub fields (speed/rpm/gear/accel/brake currently zeroed; offset skip is approximate)
- [ ] 2.6 Add unit tests for `coTuner.ts` tire/balance analysis + `forzaParser.ts` parse

### 3. Suspension Diagnostic verification (plan `1793080390691`)
- [ ] 3.1 Confirm `SuspensionDiagnosticPanel` imported + rendered at page.tsx:3869
- [ ] 3.2 Add unit tests for `lib/utils/suspensionDiagnostic.ts` (Hz, balance, damping flags)
- [ ] 3.3 Verify import path resolves (`../../../lib/utils/suspensionDiagnostic` from `app/tuneforge/components/`)

### 4. Car data & search verification
- [ ] 4.1 Confirm `scripts/build-tuneforge-cars.js` output committed (`public/tuneforge-cars.json`, `cars2.json`)
- [ ] 4.2 Confirm `app/api/tuneforge/cars/route.ts` `q` search + caching + `total` count work
- [ ] 4.3 Confirm `app/garage/page.tsx` uses `searchCars` + `garageHaystack`
- [ ] 4.4 Add integration test hitting `/api/tuneforge/cars?q=` with make/model/q

### 5. Tuneforge Comprehensive Plan — all 7 items (plan `1793014512496`)
- [ ] 5.1 Verify damping ratios 0.60–0.70 rebound / 0.30–0.45 bump in `tune-engine.ts`; add unit tests asserting ratio bounds
- [ ] 5.2 Verify aero weight compensation modifier in `tune-engine.ts:215-222`; add unit tests
- [ ] 5.3 Verify differential presets by drivetrain in `tune-engine.ts:531-542`; add unit tests asserting FWD/RWD/AWD produce different values
- [ ] 5.4 Reverse "Tune Check" UI — user enters current in-game sliders (springs/ARB/rebound/bump), back-calculates frequency/balance/damping ratios, flags handling issues (new UI)
- [ ] 5.5 Share code export UI — add "Export share code" button using `encodeShareCode` + "Import/paste" using `decodeShareCode` (logic exists in `lib/utils/shareCode.ts`)
- [ ] 5.6 Presets by surface/class dropdowns — preset bundles (spring/ARB/diff/tire by surface+class) applied to InputScreen fields
- [ ] 5.7 Verify units toggle persists and converts all displays (spring, pressure, weight, speed units)

### 6. Webpack CI fix (plan `1793165788855`) — optional
- [ ] 6.1 Create `.github/workflows/next.yml` with `npm ci` + `npm run build` (replaces `npx webpack`); only if CI is desired — no `.github/` dir currently exists
- [ ] 6.2 Verify `npm run build` completes locally before committing workflow

### 7. Validation gates
- [ ] 7.1 `npm run type-check` — 0 new errors
- [ ] 7.2 `npm run lint` — 0 errors
- [ ] 7.3 `npx jest tests/lib/tuneTuning.test.ts` + `tests/lib/carSearch.test.ts` + new telemetry/suspension/damping/aero/diff tests
- [ ] 7.4 `npx ts-node test-fh6-calculator.ts` — all tune values in slider ranges
- [ ] 7.5 `npx playwright test tests/tuneforge.spec.ts` — page loads, generate works, results render
- [ ] 7.6 Manual: two different cars with drift tune produce different ARB (car-specific ARB)

## Risks

- `fh5TuningMapData.js` is 769 KB single-line; `require()` in ESM file breaks builds — resolve before type-check
- `forzaParser.ts` stub returns zeros for most telemetry fields; CoTuner suggestions will be meaningless until parser is real
- CRLF reverts could reintroduce whitespace noise if edits were made with LF editors
- Share code UI integration depends on `shareCode.ts` encode/decode being stable (verified complete)
- Tune Check UI and preset dropdowns are new UI with no existing mockups — define exact fields/behavior during implementation

## Open questions (none blocking)

None — all scope decisions resolved. Plan is implementation-ready.
