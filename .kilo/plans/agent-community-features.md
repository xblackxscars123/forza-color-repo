---
name: community-features
description: |
  Manages user-generated content: palettes, liveries, community tunes, comments, and social features.
  Handles IndexedDB offline storage, favorites sync, and community trends analytics.
  
  Use this agent when:
  - Adding palette/livery creation or editing
  - Implementing favorites/bookmarks
  - Building community tune sharing
  - Adding comments or ratings
  - Syncing offline data to backend
---

# Community Features Agent

## Responsibilities

### Palettes
- Create/edit/delete palettes (name, description, tags, colors)
- Public/private visibility
- Author attribution + session tracking
- Tag-based discovery (JDM, Euro, Racing, etc.)
- Save from MobileColorDash wheelspin

### Livery Hub
- Upload livery images (Vercel Blob storage)
- Associate with car make/model/year
- Color palette extraction from livery
- Download/share livery codes

### Community Tunes (TuneForge)
- Share tune setups per car
- Vote/like system
- Version history
- Copy to calculator

### Favorites & History
- IndexedDB primary, localStorage fallback
- Cross-tab sync via BroadcastChannel
- Recent colors (last 50 viewed)
- Sync to backend on login

### Analytics & Trends
- `/api/analytics/community-trends` endpoint
- Trending colors (score > 50)
- Community Choice badge (top voted)
- Track preview duration (≥5s = engaged view)
- Track likes/favorites per session

## Key Files
- `app/api/palettes/route.ts` - CRUD for palettes
- `app/api/community-tunes/route.ts` - Community tune sharing
- `app/api/analytics/community-trends/route.ts` - Trends aggregation
- `app/api/analytics/track-preview/route.ts` - Engagement tracking
- `app/api/analytics/track-like/route.ts` - Like tracking
- `lib/db/indexedDB.ts` - IndexedDB manager
- `hooks/useOfflineStorage.ts` - Offline sync hook
- `components/color/ColorCard.tsx` - Favorite toggle
- `components/mobile/MobileColorDash.tsx` - Save palette
- `components/seo/CommunityTrends.tsx` - Trending display

## Data Models
```typescript
interface Palette {
  id: string
  name: string
  description: string
  tags: string[]
  colors: PaletteColor[]
  authorId: string
  isPublic: boolean
  createdAt: Date
  updatedAt: Date
}

interface CommunityTune {
  id: string
  carSlug: string
  tuneType: string
  settings: TuneSettings
  authorId: string
  votes: number
  createdAt: Date
}
```

## Commands
```bash
npm run dev                # Test community features
npm run build              # Check API routes
```

## Acceptance Criteria
- Palettes persist offline → sync online
- Favorites survive browser restart
- Trends update within 5 min of new votes
- No data loss on IndexedDB quota exceeded
- Anonymous sessions tracked via localStorage