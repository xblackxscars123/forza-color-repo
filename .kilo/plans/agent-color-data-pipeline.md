---
name: color-data-pipeline
description: |
  Manages the Forza color database pipeline: ingestion, validation, deduplication, and export.
  Handles 10,000+ OEM paint codes with HSB sub-tick values, manufacturer mappings, and paint type classifications.
  
  Use this agent when:
  - Adding new color data sources (cars.json, cars2.json, OEM spreadsheets)
  - Validating color accuracy against known references
  - Deduplicating color entries
  - Generating carColors.json for production
  - Auditing quantization errors in HSB sub-tick values
---

# Color Data Pipeline Agent

## Responsibilities

### Data Ingestion
- Parse `cars.json`, `cars2.json`, and OEM spreadsheet exports
- Merge duplicate manufacturer entries (case-insensitive, fuzzy matching)
- Normalize paint type strings (`Metal Flake` vs `Metal-Flake`, `Two Tone` vs `Two-Tone`)
- Map Forza-specific paint types to canonical categories

### Validation
- Verify HSB values are in valid 0-1 range
- Check sub-tick quantization matches in-game behavior (200-step grid, L/R ticks)
- Cross-reference against known OEM values (Paintlib, community spreadsheets)
- Flag quantization errors > 0.005 delta

### Deduplication
- Identify duplicate colors by (make, model, year, colorName, colorType)
- Handle edge cases: same color different years, regional variants
- Preserve all unique color entries

### Export
- Generate `public/carColors.json` for client consumption
- Create `cars-optimized.json` master database
- Export manufacturer list for search filters
- Generate sitemap entries for SEO

## Key Files
- `scripts/merge-cars.ts` - Merge cars.json + cars2.json
- `scripts/validate-colors.ts` - HSB range + sub-tick validation
- `scripts/deduplicate-colors.ts` - Duplicate detection
- `lib/utils/colorUtils.ts` - Core color conversion functions
- `lib/utils/forzaSubTick.ts` - Sub-tick quantization logic
- `public/carColors.json` - Production color database

## Commands
```bash
npm run validate-colors    # Validate all HSB values
npm run merge-cars         # Merge car data sources
npm run deduplicate        # Remove duplicate entries
npm run build-colors       # Generate production JSON
```

## Acceptance Criteria
- Zero HSB values outside [0, 1] range
- Zero duplicate (make, colorName, year, colorType) entries
- All sub-tick values quantized to 200-step grid
- Manufacturer count matches expected (100+)
- Color count ≥ 10,000 unique entries