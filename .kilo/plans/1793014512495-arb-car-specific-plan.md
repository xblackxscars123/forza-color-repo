# Plan: Car-specific ARB output from FH5 baseline

## Context
`calcTune` in `lib/utils/tune-engine.ts` computes ARB values from tune type/drive type and `feelAggression`. For Drift tunes, `fARB`/`rARB` depend only on `feelAggression`, so every drift car gets identical ARB. Meanwhile `fh5Baseline` (loaded from `fh5TuningMapData.js`) contains `tuning_specs.arb_front`/`arb_rear` per car but is never applied.

## Goal
Make ARB output reflect the selected car when FH5 baseline data is available, while preserving feel-aggression and mech-balance adjustments.

## Changes
- In `calcTune`, after computing base `fARB`/`rARB`, if `fh5Baseline?.tuning_specs` has `arb_front`/`arb_rear`, override bases with those values (rounded to 0.1).
- Keep existing feel (`arbFeel`), aero, mech-balance, tire-width adjustments applied on top.
- Fallback to current logic when no baseline.

## Affected files
- `lib/utils/tune-engine.ts` (ARB section ~lines 341-389)

## Validation
- Existing tests in `lib/utils/__tests__/tune-engine.test.ts` and imperial test.
- Manual: two different cars with drift tune produce different ARB.
