# Tuneforge Units Recalculation Fix

## Problem
When users change units (e.g., kg → lbs) in the Settings screen and return to the OutputScreen, the tune calculation doesn't update to reflect the new units. The OutputScreen only recalculates when feel sliders change (`feelBalance`, `feelAggress`, `arbMode`), not when `units` or `inputDevice` change.

## Root Cause
In `OutputScreen` component (line ~3015 in `page.tsx`), the `recalc` function is wrapped in a `useEffect` that only depends on `[feelBalance, feelAggress, arbMode]`. There's no effect watching for changes to `appState.units` or `appState.inputDevice`.

When `handleSaveUnits` in the parent component updates `appState.units`, the OutputScreen receives the new `appState` but doesn't trigger a recalculation.

## Solution
Add a `useEffect` in `OutputScreen` that watches for changes to `appState.units` and `appState.inputDevice` and calls `recalc` (or a similar recalculation function).

## Implementation Steps

### 1. Add useEffect for units/inputDevice changes in OutputScreen
- Location: `app/tuneforge/page.tsx` in the `OutputScreen` component, around line 3064
- Add a new `useEffect` that triggers `recalc` when `appState.units` or `appState.inputDevice` changes
- Should use the current `feelBalance` and `feelAggress` values

### 2. Ensure recalc handles units properly
- The existing `recalc` function spreads `appState` into `calcTune`, so it will pick up new units automatically
- Just need to trigger it when units change

### 3. Verify InputScreen works correctly
- InputScreen uses `localUnits` state which is updated when Settings are saved
- When user clicks "Generate Tune", it passes `localUnits` to the state
- This flow already works correctly - no changes needed

## Files to Modify
- `app/tuneforge/page.tsx` - Add useEffect in OutputScreen component

## Testing
1. Generate a tune with default units (lbs)
2. Open Settings, change weight to "kg"
3. Return to OutputScreen - verify tune values update (spring rates should change from lbs/in to n/mm or kgf/mm)
4. Verify tire pressure changes from psi to bar
5. Verify speed changes from mph to km/h