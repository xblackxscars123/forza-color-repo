---
name: pbr-rendering
description: |
  Implements physically-based rendering for Forza paint materials in React Three Fiber.
  Handles dual-tone paints, metal flake, spectraflame, carbon fiber, and chrome materials.
  
  Use this agent when:
  - Adding new paint material types
  - Fixing 3D preview rendering issues
  - Optimizing WebGL performance
  - Implementing FH6 blending formulas
  - Converting HSB to PBR material properties
---

# PBR Rendering Agent

## Responsibilities

### Material Models
- Implement `lib/utils/materialModels.ts` material definitions
- Dual-tone blending (FH6 saturation-driven formula)
- Metal Flake: high-frequency normal map + flake color layer
- Spectraflame: candy-over-zinc workaround (Chrome + vinyl decals)
- Carbon Fiber/Kevlar: weave normal maps + tinting workaround
- Damascus Steel: layered pattern + tinting
- Chrome/Polished: high specular + environment reflection

### Shader Pipeline
- `components/color/WebGLPaintPreview.tsx` - Main 3D preview
- `components/color/MiniSwatch3D.tsx` - Hover preview on ColorCard
- Layered BRDF: clearcoat → flake → base coat
- OKLab gradient for color interpolation
- Specular intensity based on saturation dominance

### Color Conversion
- HSB → RGB → OKLab for perceptually uniform gradients
- Sub-tick quantization preserved in shader uniforms
- Dual-tone: Base (X) + Highlight (Y) inputs
- Hex/RGB export for external engines (Unreal, Blender)

### Performance
- Dynamic `ssr: false` loading for heavy 3D components
- `react-window` virtualization for color grids
- Lazy-load MiniSwatch3D only on hover
- Reduce animations on mobile (`prefers-reduced-motion`)

## Key Files
- `lib/utils/materialModels.ts` - Material definitions & blend modes
- `lib/utils/colorBlending.ts` - FH6 dual-tone blending
- `lib/utils/colorUtils.ts` - HSB↔RGB↔Hex↔OKLab conversions
- `lib/utils/swatchRenderer.ts` - 2D canvas swatch generation
- `components/color/WebGLPaintPreview.tsx` - Full 3D preview
- `components/color/MiniSwatch3D.tsx` - Inline 3D swatch
- `components/color/ColorCard.tsx` - 2D swatch + 3D hover
- `components/color/HSBPopup.tsx` - WebGLPaintPreview integration

## Material Blend Modes (from materialModels.ts)
```typescript
type BlendMode = 
  | 'normal'      // Standard gloss
  | 'metallic'    // Metal flake
  | 'two-tone'    // Base + highlight
  | 'pearlescent' // Pearl shift
  | 'chrome'      // Mirror reflection
  | 'matte'       // No specular
  | 'semigloss'   // Partial specular
```

## FH6 Blending Formula
```typescript
// Saturation-driven blend factor
const blendFactor = 0.5 + (saturationDominance * 0.3)
// Base * (1 - blendFactor) + Highlight * blendFactor
// Specular intensity = saturate(saturation * 2.0)
```

## Commands
```bash
npm run dev                # Test 3D previews
npm run build              # Check WebGL bundle size
```

## Acceptance Criteria
- All paint types render without WebGL errors
- Dual-tone colors match in-game appearance
- 3D preview loads < 2s on mobile
- No memory leaks on rapid color switching
- OKLab gradients perceptually uniform