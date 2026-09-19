# Mobile UX Improvements Plan

## Current State Analysis

The app has a solid responsive foundation with:
- `useDeviceDetection` hook for device detection
- `ResponsiveLayout` component with mobile/tablet/desktop classes
- Touch optimizations in `globals.css` (44px touch targets, tap highlight removal)
- Mobile-specific grid in `SimpleColorGrid` (2 columns)
- VirtualColorGrid with mobile card sizing
- Dedicated `/mobile-dash` page with touch-first design

**Key Mobile Issues Identified:**

1. **Header Navigation** - "More" dropdown with 14 items is hard to use on mobile; primary nav buttons only show 3 on mobile (Community hidden)
2. **Search Controls** - Native `<select>` dropdowns are poor UX on mobile; no search suggestions/history
4. **Color Grid** - 2-column grid on mobile wastes space; cards could be more touch-friendly
5. **HSBPopup** - Dialog doesn't go full-screen on mobile; hard to dismiss; copy button too small
6. **Touch Targets** - Some buttons (favorite, info) are 36-44px; HSB values text too small
7. **Loading Screen** - Small progress bar, hard to tap skip
8. **ColorCard** - HSB values (sub-tick format) too small to read on mobile; no long-press action
9. **Footer** - 28 links in a wrap - overwhelming on mobile
10. **No bottom navigation** - User must scroll to top for navigation

---

## Implementation Plan

### Phase 1: Navigation & Header (High Impact)
- [ ] **1.1** Replace "More" dropdown with mobile-friendly bottom sheet/modal
- [ ] **1.2** Show all primary nav items on mobile (use horizontal scroll or smaller buttons)
- [ ] **1.3** Add sticky bottom navigation bar for primary actions (Search, Favorites, Garage, Tools)
- [ ] **1.4** Move theme toggle to bottom nav or header right (more accessible)

### Phase 2: Search & Filtering (High Impact)
- [ ] **2.1** Replace native `<select>` with custom modal-based picker (manufacturer, paint type)
- [ ] **2.2** Add search history/recent searches
- [ ] **2.3** Add "clear filters" button when filters active
- [ ] **2.4** Show filter chip badges when filters applied

### Phase 3: Color Grid & Cards (High Impact)
- [ ] **3.1** Increase mobile grid to 3-4 columns based on screen width (360px = 3, 400px+ = 4)
- [ ] **3.2** Make ColorCard HSB values larger on mobile (min 12px)
- [ ] **3.3** Add long-press on ColorCard for quick actions (favorite, copy HSB, share)
- [ ] **3.4** Add pull-to-refresh for color grid
- [ ] **3.5** Improve VirtualColorGrid mobile card sizing (dynamic based on container)

### Phase 4: HSBPopup & Details (High Impact)
- [ ] **4.1** Make HSBPopup full-screen on mobile (< 640px)
- [ ] **4.2** Add swipe-down to dismiss on mobile
- [ ] **4.3** Increase copy button size to 48px minimum
- [ ] **4.4** Add haptic feedback on copy (if supported)
- [ ] **4.5** Show hex/RGB values alongside HSB for reference

### Phase 5: Touch Targets & Interactions (Medium Impact)
- [ ] **5.1** Audit all interactive elements for 44x44px minimum
- [ ] **5.2** Add `touch-action: manipulation` to all buttons
- [ ] **5.3** Ensure focus-visible styles work for keyboard navigation
- [ ] **5.4** Add active/tap states for all cards/buttons

### Phase 6: Performance & Polish (Medium Impact)
- [ ] **6.1** Reduce animations on mobile (respect prefers-reduced-motion)
- [ ] **6.2** Optimize image loading (lazy load color swatches)
- [ ] **6.3** Add skeleton loaders for color grid
- [ ] **6.4** Improve scroll performance with `will-change` containment

### Phase 7: Footer & Secondary Navigation (Low Impact)
- [ ] **7.1** Collapse footer links into categorized accordions on mobile
- [ ] **7.2** Add "Back to top" floating button on long pages

---

## Technical Approach

### Files to Modify
| File | Changes |
|------|---------|
| `components/layout/Header.tsx` | Bottom sheet for "More", bottom nav bar |
| `components/color/OptimizedSearchControls.tsx` | Custom select modals, filter chips |
| `components/color/SimpleColorGrid.tsx` | 3-4 column mobile grid |
| `components/color/ColorCard.tsx` | Larger HSB text, long-press handler |
| `components/color/VirtualColorGrid.tsx` | Dynamic mobile card sizing |
| `components/color/HSBPopup.tsx` | Full-screen mobile, swipe dismiss |
| `components/layout/Footer.tsx` | Collapsible sections on mobile |
| `app/globals.css` | Touch target utilities, mobile animations |

### New Components
- `components/ui/BottomSheet.tsx` - Reusable bottom sheet for mobile
- `components/ui/SelectModal.tsx` - Touch-friendly select replacement
- `components/layout/BottomNavigation.tsx` - Sticky bottom nav bar

---

## Validation Criteria

### Must Pass
- [ ] All interactive elements ≥ 44x44px on mobile
- [ ] No horizontal overflow on 320px width
- [ ] HSBPopup usable one-handed on mobile
- [ ] Search/filters work without native selects
- [ ] Color grid shows ≥3 columns on 360px width

### Should Pass
- [ ] Lighthouse Mobile score ≥ 90
- [ ] No layout shift (CLS < 0.1)
- [ ] Touch interactions feel native (no 300ms delay)

### Nice to Have
- [ ] Haptic feedback on key actions
- [ ] Pull-to-refresh on color grid
- [ ] Offline-first color browsing

---

## Rollout Strategy

1. **Phase 1-2** (Navigation + Search) - Core usability, ship first
2. **Phase 3-4** (Grid + Popup) - Primary user flows
3. **Phase 5-7** (Polish) - Incremental improvements

Each phase can be deployed independently with feature flags if needed.