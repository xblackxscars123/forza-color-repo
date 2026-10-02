# Tier 3 & Tier 4 Community Features Implementation Plan

**Project:** Forza Color Repo / TuneForge  
**Created:** 2026-09-28  
**Status:** Planning Phase  

---

## Overview

This plan consolidates the **Tier 3 (Week 2-4)** community-requested feature roadmap and outlines **Tier 4** strategic extensions. Tier 1 critical fixes are complete. Tier 2 (physics migration + validation) is in progress via the consolidated plan.

---

## Tier 3: Community-Requested Features (Week 2-4)

### Priority Matrix

| Priority | Feature | Impact | Effort | Dependencies |
|----------|---------|--------|--------|--------------|
| **P0** | Gear Ratio Calculator (per-gear) | High | Medium | tune-engine.ts gearing logic |
| **P0** | FH6 Tune Share-Code Import/Export | High | High | Share code format spec, crypto |
| **P0** | Mechanical/Aero Balance Readout | High | Low | tune-engine.ts aero/springs |
| **P1** | Stock Gear Ratio & Final Drive DB | Medium | Medium | Car database enrichment |
| **P1** | Custom Tire Presets | Medium | Low | tire pressure logic, storage |
| **P2** | Differential Visualizer | Medium | Medium | Canvas/WebGL, diff logic |
| **P2** | Suspension Travel Calculator | Medium | Medium | ride height + spring rates |
| **P2** | True kgf/mm Spring-Rate Units | Low | Low | Unit conversion in tune-engine |
| **P2** | Tune-Section Keyboard Shortcuts | Low | Low | InputScreen/Advanced tab |
| **P3** | Offline-First Caching (SW/IndexedDB) | High | High | Service Worker, DB schema |

---

## Feature Specifications

### 3.1 Gear Ratio Calculator (Per-Gear) — P0

**Goal:** Full per-gear ratio calculator with RPM/speed readouts per gear, final drive optimization, and shift-point visualization.

#### Requirements
- Input: gear count (4-8), final drive, individual gear ratios, tire diameter, redline RPM
- Output: speed at redline per gear, RPM drop on shift, optimal shift points
- Visual: gear ladder chart, speed/RPM cross-plot
- Integration: reuse `calculateGearRatios()` from `tune-engine.ts` (lines 301-381)
- Presets: stock ratios from car database (see 3.4), popular community ratios

#### UI Location
- New tab in TuneForge: `gearing` (between `advanced` and `fixit`)
- Or: expand Advanced tab with dedicated Gearing section

#### Files to Create/Modify
```
app/tuneforge/components/GearRatioCalculator.tsx      # New component
app/tuneforge/components/GearLadderChart.tsx          # Canvas/SVG chart
app/tuneforge/components/ShiftPointVisualizer.tsx     # New component
lib/utils/gearing.ts                                  # Shared gearing utilities
app/tuneforge/page.tsx                                # Add tab, wire state
```

#### Acceptance Criteria
- [ ] Calculates speed at redline for each gear ±1%
- [ ] Shows RPM drop on upshift for each gear transition
- [ ] Recommends optimal final drive for target top speed
- [ ] Exports gear set as shareable JSON
- [ ] Imports gear set from JSON/share code
- [ ] Unit tests cover 4-8 gear configurations

---

### 3.2 FH6 Tune Share-Code Import/Export — P0

**Goal:** Native support for Forza Horizon 6 tune share codes (import/export), with backward compatibility for FH5 codes.

#### Requirements
- **Export:** Serialize full tune state (all categories) → compact base64/alphanumeric code
- **Import:** Parse share code → populate all tune inputs + advanced sliders
- **Format:** Versioned binary format (1 byte version + compressed payload)
- **Validation:** Verify code integrity, version compatibility, car match
- **Sharing:** Copy to clipboard, generate shareable URL (`/tuneforge?code=...`)

#### Technical Approach
```
Share Code Structure (v1):
[version:1][carId:varint][tuneType:1][payload:compressed][checksum:2]

Payload fields (bit-packed):
- springs (F/R): 10 bits each (50-300 lb/in → 0-250)
- damping (F/R bump/rebound): 8 bits each (1-65)
- ARB (F/R): 7 bits each (1-65)
- ride height (F/R): 6 bits each (3.5-13 cm)
- aero (F/R): 7 bits each (0-100)
- brake pressure: 8 bits (50-200)
- brake balance: 7 bits (0-100 display)
- diff (accel/decel): 7 bits each (0-100)
- gear ratios: 10 bits each × gearCount (0.5-5.0)
- final drive: 10 bits (2.0-6.0)
- tire pressure (F/R): 7 bits each (15-50 PSI)
- alignment (camber/toe/caster): 8 bits each
- tire compound: 3 bits
- tune type: 4 bits
```

#### Files to Create/Modify
```
lib/utils/shareCode.ts              # Core encode/decode (NEW)
lib/utils/shareCodeV1.ts            # v1 implementation (NEW)
lib/utils/shareCodeFH5.ts           # FH5 legacy support (NEW)
app/tuneforge/components/ShareCodeModal.tsx  # Import/Export UI (NEW)
app/tuneforge/page.tsx              # Wire share buttons, URL handling
app/tuneforge/car/[slug]/client.tsx # Share integration on car page
```

#### Acceptance Criteria
- [ ] Export generates valid code < 200 chars
- [ ] Import restores tune to ±1 slider unit accuracy
- [ ] Invalid codes show descriptive error (version mismatch, corrupt, car mismatch)
- [ ] FH5 codes import with field mapping (warn on unmapped fields)
- [ ] Round-trip test: export → import → export = identical
- [ ] URL sharing works: `/tuneforge?code=ABC123` loads tune

---

### 3.3 Mechanical/Aero Balance Readout — P0

**Goal:** Real-time mechanical grip vs. aero balance indicator with actionable tuning guidance.

#### Requirements
- **Mechanical Balance:** Front/rear spring rate ratio, ARB ratio, weight distribution
- **Aero Balance:** Front/rear downforce ratio at speed
- **Combined Score:** Single "Balance Index" (-100 to +100, 0 = neutral)
- **Visual:** Dual gauge (mechanical | aero) + combined meter
- **Guidance:** Text recommendations based on imbalance direction

#### Calculation (in `tune-engine.ts`)
```typescript
// Mechanical: spring rate bias + ARB bias + weight dist
mechanicalBias = (frontSpring / rearSpring - 1) * 50
             + (frontARB / rearARB - 1) * 30
             + (frontWeightPct - 50) * 2

// Aero: downforce ratio at 200 km/h
aeroBias = (frontDownforce / rearDownforce - 1) * 100

// Combined (weighted 60/40 mechanical/aero for circuit)
balanceIndex = mechanicalBias * 0.6 + aeroBias * 0.4
```

#### Files to Create/Modify
```
lib/utils/balanceReadout.ts         # Calculation logic (NEW)
app/tuneforge/components/BalanceReadout.tsx  # UI component (NEW)
app/tuneforge/page.tsx              # Wire into OutputScreen / Advanced tab
```

#### Acceptance Criteria
- [ ] Updates in real-time as sliders change
- [ ] Shows mechanical/aero/combined with color coding (green/yellow/red)
- [ ] Clicking recommendation applies suggested delta
- [ ] Matches tunelab balance logic within ±5 index points

---

### 3.4 Stock Gear Ratio & Final Drive Database — P1

**Goal:** Enrich car database with stock transmission ratios and final drives for all 900+ cars.

#### Requirements
- Source: Forza game data, community spreadsheets, telemetry
- Fields per car: `gearRatios: number[]`, `finalDrive: number`, `gearCount: number`
- API: Extend `/api/tuneforge/cars` response with `transmission` object
- Fallback: Estimated ratios by PI class/drivetrain when unknown

#### Data Model
```typescript
interface TransmissionSpec {
  gearCount: 4 | 5 | 6 | 7 | 8;
  ratios: number[];        // [1st, 2nd, 3rd, 4th, 5th?, 6th?, 7th?, 8th?]
  finalDrive: number;      // e.g., 3.42
  source: 'factory' | 'estimated' | 'community';
}
```

#### Files to Create/Modify
```
public/tuneforge-cars.json              # Add transmission field to each car
app/api/tuneforge/cars/route.ts         # Serve transmission data
lib/utils/transmissionEstimates.ts      # Fallback estimation by PI/drivetrain
app/tuneforge/components/GearRatioCalculator.tsx  # Consume stock ratios
```

#### Acceptance Criteria
- [ ] ≥80% of cars have factory transmission data
- [ ] Estimated ratios produce drivable tunes (validated by V1 tests)
- [ ] Gear calculator pre-fills with stock ratios on car select
- [ ] "Reset to Stock" button in gear calculator

---

### 3.5 Custom Tire Presets — P1

**Goal:** Save/manage custom tire pressure and compound presets per car/tune type.

#### Requirements
- Preset: name, tire compound, front/rear pressure, temp targets
- Storage: IndexedDB (offline) + Turso sync (when authenticated)
- UI: Preset selector in Quick tab + Advanced tab tire section
- Default presets: Track, Drift, Drag, Wet, Rally, Off-road

#### Files to Create/Modify
```
lib/utils/tirePresets.ts              # Preset CRUD, IndexedDB schema (NEW)
hooks/useTirePresets.ts               # React hook (NEW)
app/tuneforge/components/TirePresetSelector.tsx  # UI (NEW)
app/tuneforge/page.tsx                # Wire into tire pressure inputs
```

#### Acceptance Criteria
- [ ] Create/rename/delete presets persist across sessions
- [ ] Presets sync to cloud when logged in (future auth)
- [ ] Applying preset updates pressure sliders + temp targets
- [ ] Default presets match tune-type recommendations

---

### 3.6 Differential Visualizer — P2

**Goal:** Interactive differential behavior visualization (torque split, lock-up characteristics).

#### Requirements
- Visual: Torque bias diagram (front/rear/center for AWD)
- Sliders: accel lock %, decel lock %, preload
- Real-time: Show torque distribution at 0%, 50%, 100% throttle
- Integration: Reads/writes diff values from tune state

#### Files to Create/Modify
```
app/tuneforge/components/DifferentialVisualizer.tsx  # Canvas/WebGL (NEW)
lib/utils/differential.ts             # Torque split calculations (NEW)
app/tuneforge/page.tsx                # Wire into Advanced tab diff section
```

#### Acceptance Criteria
- [ ] Shows torque split for RWD/FWD/AWD correctly
- [ ] Animates torque transfer on throttle/brake input
- [ ] Lock % sliders update visual in real-time
- [ ] Matches in-game diff behavior (validated by community)

---

### 3.7 Suspension Travel Calculator — P2

**Goal:** Calculate and visualize suspension travel, bump stop engagement, and frequency vs. travel trade-offs.

#### Requirements
- Inputs: ride height, spring rate, bump stop gap, damper length
- Outputs: static sag, dynamic travel at 1G/2G/3G, bump stop engagement speed
- Visual: Travel diagram with bump stop zone highlighted
- Warning: Flag when travel < 25mm (bottom-out risk)

#### Files to Create/Modify
```
lib/utils/suspensionTravel.ts         # Physics calculations (NEW)
app/tuneforge/components/SuspensionTravelChart.tsx  # Chart (NEW)
app/tuneforge/page.tsx                # Wire into Advanced tab springs/ride height
```

#### Acceptance Criteria
- [ ] Calculates static sag from spring rate + corner weight
- [ ] Shows dynamic travel at lateral G increments
- [ ] Highlights bump stop engagement point
- [ ] Warns when setup risks bottom-out

---

### 3.8 True kgf/mm Spring-Rate Units — P2

**Goal:** Display spring rates in kgf/mm alongside lb/in with correct conversion.

#### Requirements
- Conversion: 1 kgf/mm = 55.997 lb/in (exact)
- UI: Toggle unit display globally or per-field
- Internal: Store in lb/in (game units), display converted
- Precision: Show 1 decimal in kgf/mm (e.g., 7.2 kgf/mm)

#### Files to Modify
```
lib/utils/tune-engine.ts              # Add unit conversion helpers
lib/utils/tuneLimits.ts               # Add kgf/mm clamp ranges
app/tuneforge/components/SpringRateInput.tsx  # Unit toggle UI
app/tuneforge/page.tsx                # Global unit preference state
```

#### Acceptance Criteria
- [ ] Toggle persists in localStorage
- [ ] All spring displays respect unit setting
- [ ] Conversion accurate to 0.1 kgf/mm
- [ ] Clamp ranges correct in both units

---

### 3.9 Tune-Section Keyboard Shortcuts — P2

**Goal:** Power-user keyboard navigation for all tune sections.

#### Requirements
- Shortcuts: `Alt+1`..`Alt+6` for tabs, `Ctrl+Enter` generate, `Ctrl+S` save
- Advanced tab: Arrow keys navigate sliders, `PageUp/Down` jump categories
- Focus management: Trap focus in modals, restore on close
- Help: `?` key shows shortcut overlay

#### Files to Create/Modify
```
hooks/useTuneShortcuts.ts             # Shortcut registry (NEW)
app/tuneforge/components/ShortcutHelp.tsx  # Help overlay (NEW)
app/tuneforge/page.tsx                # Register shortcuts, focus management
app/globals.css                       # Focus-visible styles
```

#### Acceptance Criteria
- [ ] All major actions accessible via keyboard
- [ ] Shortcut overlay lists all bindings
- [ ] No conflicts with browser/OS shortcuts
- [ ] Works on mobile with external keyboard

---

### 3.10 Offline-First Caching — P3

**Goal:** Full offline capability for TuneForge (calculator, car DB, saved tunes).

#### Requirements
- Service Worker: Cache app shell, car database, tune-engine WASM/JS
- IndexedDB: Cache car data, user tunes, community tunes (recent)
- Background sync: Queue tune saves/submissions when offline
- UI: Offline indicator, "Sync pending" badge

#### Files to Create/Modify
```
public/sw.js                          # Service Worker (NEW)
lib/utils/offlineDB.ts                # IndexedDB schema + ops (NEW)
hooks/useOfflineSync.ts               # Background sync hook (NEW)
app/tuneforge/page.tsx                # Offline state UI
next.config.js                        # PWA config (workbox)
```

#### Acceptance Criteria
- [ ] App loads fully offline (car DB, calculator, saved tunes)
- [ ] Tune generation works offline
- [ ] Saves queue and sync when online
- [ ] Lighthouse PWA score ≥ 90
- [ ] Cache updates on deploy (versioned)

---

## Tier 4: Strategic Extensions (Month 2+)

### 4.1 Community Tune Marketplace
- Rating/review system for community tunes
- Tune collections (user-curated)
- Featured tunes by track/car/class
- Fork/remix workflow with attribution

### 4.2 Telemetry-Driven Tuning
- Real-time telemetry ingest (via UDP/telemetry apps)
- Auto-suggest fixes from lap data
- Tyre temp analysis → pressure/camber recommendations
- Brake trace analysis → balance/pressure recommendations

### 4.3 AI Tuning Coach
- Conversational tuning assistant (LLM + physics fallback)
- "Why did you suggest this?" explanations
- Learning from user accept/reject feedback
- Multi-lap strategy optimization

### 4.4 Multi-Car Comparison
- Side-by-side tune comparison (2-4 cars)
- Differential analysis (what changes between tunes)
- "Clone tune to another car" with smart scaling

### 4.5 Tournament/League Integration
- League-specific tune regulations (PI caps, banned parts)
- Auto-validate tune compliance
- Export tournament-ready tune sheets (PDF/CSV)

### 4.6 Advanced Physics Modules
- Tire model: Pacejka/MF-Tyre integration
- Damper dyno curves (user-uploaded)
- Chassis flex modeling
- Aero map import (CFD data)

---

## Implementation Sequence

### Sprint 1 (Week 1-2): Foundation + P0 Features
1. **3.1 Gear Ratio Calculator** — Core logic + UI tab
2. **3.3 Balance Readout** — Low effort, high value
3. **3.2 Share Code v1** — Start encoder/decoder (parallel)

### Sprint 2 (Week 3-4): Complete P0 + P1
4. **3.2 Share Code** — Complete import/export, URL sharing
5. **3.4 Stock Transmission DB** — Data enrichment + API
6. **3.5 Tire Presets** — IndexedDB + UI

### Sprint 3 (Week 5-6): P2 Polish
7. **3.6 Differential Visualizer**
8. **3.7 Suspension Travel Calculator**
9. **3.8 kgf/mm Units**
10. **3.9 Keyboard Shortcuts**

### Sprint 4 (Week 7-8): P3 Offline + Tier 4 Prep
11. **3.10 Offline-First Caching** — SW + IndexedDB
12. **Tier 4 Spike** — Prototype AI Coach / Telemetry ingest

---

## Validation Gates

### Per-Feature
- [ ] TypeScript strict mode passes
- [ ] ESLint passes
- [ ] Unit tests ≥ 80% coverage
- [ ] Playwright E2E: happy path + error cases
- [ ] Mobile responsive (360px+)
- [ ] Accessibility: keyboard, screen reader, contrast

### Integration (Pre-Merge)
- [ ] `npm run type-check` — 0 new errors
- [ ] `npm run lint` — 0 errors
- [ ] `npx ts-node test-fh6-calculator.ts` — all tune values in slider ranges
- [ ] `npx jest tests/lib/tuneTuning.test.ts` — all tune types valid
- [ ] `npx playwright test tests/tuneforge.spec.ts` — page loads, generate works, results render
- [ ] Lighthouse Mobile ≥ 90, CLS < 0.1
- [ ] Share code round-trip test passes
- [ ] Offline mode functional test passes

---

## Key Files Reference

### Existing (from Tier 1/2)
```
lib/utils/tune-engine.ts              # Canonical physics (source of truth)
app/tuneforge/page.tsx                # Main page (tabs, state, integration)
app/tuneforge/car/[slug]/client.tsx   # Per-car calculator
lib/utils/tuneLimits.ts               # Slider ranges + clampTuneRecord
lib/utils/aiTuningFallback.ts         # Deterministic fallback
tests/lib/tuneTuning.test.ts          # Unit tests
test-fh6-calculator.ts                # Integration test
tests/tuneforge.spec.ts               # E2E tests
```

### New (Tier 3)
```
lib/utils/shareCode.ts                # Share code v1 encode/decode
lib/utils/shareCodeFH5.ts             # FH5 legacy import
lib/utils/gearing.ts                  # Gearing calculations
lib/utils/balanceReadout.ts           # Mechanical/aero balance
lib/utils/transmissionEstimates.ts    # Fallback gear ratios
lib/utils/tirePresets.ts              # Preset CRUD + IndexedDB
lib/utils/differential.ts             # Torque split math
lib/utils/suspensionTravel.ts         # Travel calculations
lib/utils/offlineDB.ts                # IndexedDB schema
hooks/useTirePresets.ts               # Tire preset hook
hooks/useOfflineSync.ts               # Background sync hook
hooks/useTuneShortcuts.ts             # Keyboard shortcuts
app/tuneforge/components/
  ├── GearRatioCalculator.tsx
  ├── GearLadderChart.tsx
  ├── ShiftPointVisualizer.tsx
  ├── ShareCodeModal.tsx
  ├── BalanceReadout.tsx
  ├── TirePresetSelector.tsx
  ├── DifferentialVisualizer.tsx
  ├── SuspensionTravelChart.tsx
  ├── SpringRateInput.tsx
  ├── ShortcutHelp.tsx
public/sw.js                          # Service Worker
```

---

## Risk Mitigation

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| FH6 share code format unknown | High | High | Reverse-engineer from game/network captures; design extensible v1 format |
| Offline DB schema migration | Medium | Medium | Versioned IndexedDB, auto-migrate on open |
| Physics validation drift | Medium | High | Run V1-V4 validation suite after each physics-adjacent change |
| Mobile performance (charts) | Medium | Medium | Canvas over SVG, requestAnimationFrame, memoize |
| Community data quality | Medium | Low | Source attribution, validation flags, community moderation |

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Gear calculator usage | >20% of tune sessions |
| Share code export rate | >15% of generated tunes |
| Balance readout engagement | >30% of advanced tab users |
| Offline session rate | >5% of total sessions |
| Community tune imports | >100/month by Month 3 |
| Lighthouse PWA score | ≥90 |
| Mobile CLS | <0.1 |

---

## Notes

- **Share Code Priority:** FH6 format is undocumented. Design v1 as Forza-agnostic; add FH6-specific mapping when format is known.
- **Physics Consistency:** All new calculators must use `tune-engine.ts` constants/formulas. No duplicate physics logic.
- **Mobile-First:** All new UI components must pass mobile validation gates (44x44 touch targets, 3-col grid at 360px).
- **Backward Compatibility:** FH5 tune import must not break existing user workflows.
- **Performance:** Heavy calculations (gearing, suspension) should use Web Workers or `requestIdleCallback`.

---

*This plan is a living document. Update as features are implemented and validated.*
