# Telemetry Co-Tuner Integration Plan (co-driver style)

## Goal
Connect laptop to PC running Forza, receive live UDP telemetry (like co-driver), and integrate seamlessly into TuneForge as a 'Co-Tuner' that uses real telemetry to suggest/adjust tune values in real-time or from recorded laps.

## Current State
- Telemetry page exists at pp/telemetry/page.tsx with bridge download/status
- Telemetry dashboard components in components/telemetry/ (TelemetryDashboard.js, TelemetryMap.js)
- Python telemetry service in python-services/telemetry/ (parser, receiver, derive)
- Bridge in public/bridge/forza-telemetry-bridge.js + API routes
- Forza Horizon UDP on port 5300 (FH5/FH6/FM)
- TuneForge has physics engine (lib/utils/tune-engine.ts) and UI

## Architecture (mirror co-driver)
`
[Forza on PC] --UDP:5300--> [Bridge/Receiver] --WS/HTTP--> [Next.js API/WS] --> [TuneForge UI]
                                                                      |
                                                                   Co-Tuner Engine
                                                                   (analyze suspension/tires/dampers/brake/balance)
`

## Implementation Plan

### Phase 1: Network/Bridge Setup (PC-Laptop)
- [ ] Add WebSocket server/API for telemetry streaming
- [ ] Create connection manager: auto-discover bridge on LAN, manual IP:port
- [ ] Add 'Co-Tuner' tab/mode in TuneForge UI
- [ ] Store connection config in localStorage

### Phase 2: Telemetry Data Normalization
- [ ] Create unified telemetry schema
- [ ] Parse Forza Horizon 6 packet format (port 5300)
- [ ] Add live state store for telemetry
- [ ] Track per-corner data (FL/FR/RL/RR)

### Phase 3: Co-Tuner Engine
- [ ] Tire analysis: temp spread, optimal temps, slip ratios
- [ ] Balance analysis: understeer/oversteer detection
- [ ] Suspension analysis: damper velocity histograms, ride height, roll
- [ ] Brake analysis: lockup, bias issues
- [ ] Suggestions: map issues to tune changes (ARB, springs, dampers, pressures, camber, toe)
- [ ] Confidence scoring

### Phase 4: TuneForge UI Integration
- [ ] Add CoTunerPanel in Input/Output screens
- [ ] Live view: G-G plot, tire temps, slip, inputs, delta
- [ ] Suggestion cards with 'Apply to Tune' button
- [ ] Link telemetry session to current tune
- [ ] Compare laps, track map with heat overlay
- [ ] Record sessions to garage

### Phase 5: Polish & Testing
- [ ] Test with FH6 on PC, laptop connecting over LAN
- [ ] Validate suggestions against known issues
- [ ] Add fallback if no telemetry

## Files to Create/Modify
- pp/tuneforge/components/CoTunerPanel.tsx (new)
- pp/tuneforge/hooks/useTelemetry.ts (new)
- lib/telemetry/coTuner.ts (new)
- lib/telemetry/forzaParser.ts (new)
- pp/api/telemetry/stream/route.ts (new)
- Modify pp/tuneforge/page.tsx

## Quick Start
1. Run bridge on PC: public/bridge/start-bridge.bat
2. Set Forza Data Out to PC IP:5300
3. On laptop, connect to PC bridge IP in TuneForge Co-Tuner
4. Drive a lap, get suggestions
