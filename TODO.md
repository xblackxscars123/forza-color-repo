# TODO: Enhanced Paint Swatch Rendering

## Goal
Make paint swatches more accurately represent Forza Horizon's dual-tone paint system by using 3D WebGL rendering and enhanced 2D canvas fallbacks.

## Steps

### Phase 1: Enhance 2D Canvas Swatch Renderer
- [x] **1.1 Enhance `swatchRenderer.ts`** — For dual-tone paints, render a gradient from base color (shadow/dark area) to highlight color (lit area) instead of a single blended color, simulating view-dependent color-shift. Added 3D curved highlight with specular reflection, improved flake distribution with density-based clustering, added pearlescent color-shift overlay, and seeded random for consistent flakes.
- [x] **1.2 Improve flake rendering** — Flakes now concentrate in the lit area (top-left) with brightness boost near the light source
- [x] **1.3 Add pearlescent hint** — Linear gradient overlay from highlight to base for pearlescent paints

### Phase 2: Create Mini 3D Swatch Component
- [x] **2.1 Create `MiniSwatch3D.tsx`** — A lightweight Three.js component that renders a small curved panel/sphere with the same PBR material logic from `WebGLPaintPreview.tsx`. Uses `buildPaintMaterial()` for dual-tone layering (base + specular + sheen + clearcoat)
- [x] **2.2 Add lazy loading** — Component is dynamically imported via `next/dynamic` with `ssr: false` — only loaded when user hovers over a dual-tone swatch
- [x] **2.3 Add hover/click interaction** — `ColorCard.tsx` detects hover state with 150ms delay to avoid flicker, shows MiniSwatch3D inline overlay on dual-tone paints

### Phase 3: Integrate into ColorCard
- [x] **3.1 Update `ColorCard.tsx`** — Enhanced 2D swatch (with 3D curved highlight, base-to-highlight gradient for dual-tone, pearlescent shift, improved flakes) as default background. Fades to MiniSwatch3D overlay on hover for dual-tone paints
- [x] **3.2 Add dual-tone visual indicator** — "3D" badge with Rotate3D icon appears on dual-tone swatches top-right, glows fuchsia on hover with slow-spin animation

### Phase 4: Polish & Testing
- [x] **4.1 Performance optimization** — MiniSwatch3D is lazy-loaded via dynamic import; hover uses 150ms debounce; seeded random prevents flake jitter
- [x] **4.2 Fallback handling** — Enhanced 2D canvas swatch serves as default; MiniSwatch3D gracefully falls back to its loading placeholder when WebGL is slow
- [x] **4.3 CSS animations** — Added `animate-fade-in` and `animate-spin-slow` to `animations.css`
