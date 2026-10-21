# TuneForge + Car Database + Gemini Auto-Tune Integration Plan

## Goal
Wire the Tuneforge module and car database together behind a server-side Gemini pipeline so users can request an automated tune ("tune this car for X") and receive a validated, parseable setup, with graceful fallback to the deterministic formula engine when Gemini is unavailable.

## Scope / Out of Scope
- In scope: server route, client UI trigger, car-context injection, structured response parsing, validation, fallback, caching, telemetry.
- Out of scope: billing/usage accounts, multi-provider beyond Gemini, real-time tuning during races.

## Current State
- Car data: `public/tuneforge-cars.json` served by `/api/tuneforge/cars` (useCars enriches).
- `lib/services/carDatabase.ts` serves FH5 car data from `data/cars-optimized.json`; getAllCars filters zero-stat entries.
- Gemini: `/api/tuneforge/ai-tune` POST already calls Gemini models with FH6 prompt and fallback; accepts `carInfo`, `userGoal`, drivetrain/weight/power/pi/currentTune/compound.
- Client page wires Gemini key settings and manual copy/paste flow.

## Key Decisions Needed (resolve before impl)
1. Single "Auto Tune" button vs per-section AI improve? Recommend single button feeding full car state.
2. Whether to require user Gemini key (env `GEMINI_API_KEY`) vs BYO client key. Recommend server env (existing) + optional client override header.
3. Structured response: keep free-text FH6 sections + add JSON block for programmatic apply. Recommend AI returns markdown + fenced JSON `{"tune": {...}}`; client parses JSON and applies; fallback text-only still actionable.

## Architecture
Server:
- POST `/api/tuneforge/ai-tune` (existing) hardened to:
  - Lookup car by id from car database (instead of client-sent `carInfo` string) to guarantee consistent context.
  - Build car profile (make, model, year, type, PI, stats, drivetrain, weight, engine, country) and merge user currentTune.
  - Prompt Gemini to return markdown + fenced JSON.
  - Validate parsed JSON against tune schema (ranges per SYSTEM_PROMPT). On validation failure, retry once with correction prompt; else fallback.
  - Cache identical (car+goal+currentTune hash) responses for 1h in-memory (edge/memory) to reduce quota.
Client:
- `useCars` exposes selected car id; client passes `carId` + `userGoal` instead of carInfo.
- New hook `useAutoTune` calls route, parses response, validates, applies tune to form state, surfaces source ('ai'|'fallback') + model.
- UI: "Auto Tune (Gemini)" button near tune controls; loading state; diff preview before apply; toast on fallback.

## Failure Modes
- Missing env key -> deterministic fallback (already).
- Rate limit / 429 -> fallback + backoff (already).
- Malformed JSON -> retry once then fallback text (new).
- Out-of-range values -> clamp to allowed ranges before apply.
- Unknown car id -> 400.

## Data Flow
client (carId, goal, currentTune) -> server resolves car -> prompts Gemini -> returns {response, model, source, tune?} -> client parses/clamps/applies.

## Files to Touch
- `app/api/tuneforge/ai-tune/route.ts` (car lookup, JSON schema, validation, cache)
- `app/tuneforge/page.tsx` (button, flow)
- `app/tuneforge/hooks/useCars.ts` (ensure car id/stable lookup)
- new `lib/tuneforge/tuneSchema.ts` (zod/jsonschema + clamp)
- new `lib/services/carLookup.ts` (server-side car db access, reuse cars-optimized + tuneforge-cars)

## Validation
- type-check (npm run type-check) 0 errors.
- lint.
- Manual: run dev server, pick a car, submit goal, verify tune applies and values in range; verify fallback when env key removed.
- Add unit tests for tuneSchema clamp/validate if test infra present (check package scripts).

## Risks
- Prompt token cost with full car list; only send selected car.
- Server memory cache lost on redeploy (acceptable v1).
- Client BYO key not supported initially.

## Open Questions
- Should AI tune overwrite whole tune or only changed fields? (default whole, confirm)
- Persist auto-tuned setups to community-tunes endpoint? (optional)

## Implementation Order
1. tuneSchema + clamp
2. server car lookup
3. route changes
4. client hook + UI
5. tests + typecheck
