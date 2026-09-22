---
name: mobile-ux
description: |
  Implements mobile-first responsive design and touch interactions for the Forza Color Repo.
  Handles bottom navigation, touch-friendly controls, pull-to-refresh, haptic feedback, and responsive grids.
  
  Use this agent when:
  - Improving mobile usability (touch targets, gestures, layouts)
  - Implementing bottom navigation or bottom sheets
  - Fixing mobile-specific rendering issues
  - Optimizing for 320px-480px viewports
  - Adding haptic feedback or native-like interactions
---

# Mobile UX Agent

## Responsibilities

### Navigation
- Sticky bottom navigation bar (Home, Search, Favorites, Tools, Menu)
- Bottom sheet modals for "More" menu, select pickers
- Horizontal scroll for primary nav on mobile
- Swipe-down to dismiss dialogs/popups

### Touch Interactions
- 44x44px minimum touch targets on all interactive elements
- `touch-action: manipulation` on buttons/links
- Long-press for quick actions (favorite, copy, share)
- Pull-to-refresh on color grid
- Haptic feedback via `navigator.vibrate()`

### Responsive Layouts
- Color grid: 2 cols (<360px) → 3 cols (360-399px) → 4 cols (400px+)
- VirtualColorGrid dynamic card sizing
- HSBPopup full-screen on <640px
- Search history dropdown on focus

### Forms & Controls
- Custom SelectModal replacing native `<select>`
- Search history with localStorage persistence
- Filter chips with one-tap removal
- Clear all filters button

## Key Files
- `components/layout/Header.tsx` - Bottom sheet, mobile nav
- `components/layout/BottomNavigation.tsx` - Sticky bottom bar
- `components/color/OptimizedSearchControls.tsx` - Custom selects, history
- `components/color/SimpleColorGrid.tsx` - Responsive grid, pull-to-refresh
- `components/color/ColorCard.tsx` - Long-press, larger HSB text
- `components/color/VirtualColorGrid.tsx` - Dynamic card sizing
- `components/color/HSBPopup.tsx` - Full-screen, swipe dismiss
- `components/ui/SelectModal.tsx` - Touch-friendly picker
- `components/ui/BottomSheet.tsx` - Reusable bottom sheet
- `app/globals.css` - Touch utilities, animations

## Current Phase Status (from 1789375721950-mobile-ux-improvements.md)
- ✅ Phase 1: Navigation & Header
- ✅ Phase 2: Search & Filtering
- ✅ Phase 3: Color Grid & Cards
- ✅ Phase 4: HSBPopup & Details
- ⏳ Phase 5: Touch Targets & Interactions
- ⏳ Phase 6: Performance & Polish
- ⏳ Phase 7: Footer & Secondary Navigation

## Commands
```bash
npm run dev                # Test on mobile viewport
npm run build              # Production build check
npx playwright test tests/home-page.spec.ts --project=mobile-chrome
```

## Acceptance Criteria
- All interactive elements ≥ 44x44px on mobile
- No horizontal overflow on 320px width
- HSBPopup usable one-handed on mobile
- Search/filters work without native selects
- Color grid shows ≥3 columns on 360px width
- Lighthouse Mobile score ≥ 90
- CLS < 0.1