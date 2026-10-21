# Plan: float most-picked colors to top + restore Tokyo video backgrounds

**Path:** `.kilo/plans/1790050884915-popular-colors-tokyo-video.md`
**Goal:** Two user requests:
1. Most-picked colors float to the top of the "all colors" list.
2. Restore the Tokyo video backgrounds, working on all PC devices and high-end phones.

---

## Current state (as verified by direct file reads)

Part 1 (popular colors) is PARTIALLY implemented but broken/incomplete — likely from an aborted prior agent run:

| File | Status | Detail |
|------|--------|--------|
| `lib/utils/colorListOrder.ts` | ⚠️ Broken | Tiebreak (make → colorName → year) JSDoc + impl present, **but line 4 is corrupted**: `return \-\-` instead of a proper template-literal return for `getColorId`. This will fail `tsc`. |
| `components/seo/CommunityTrends.tsx` | ✅ Done | `limit` prop (default 20), fetches `?limit=`, slices `trends.slice(0, limit)`. |
| `app/api/analytics/community-trends/route.ts` | ✅ Done | `?limit=N` query param (default 20, max 1000), applied to cache path (re-derives live when non-default) and live `LIMIT ?`. Backward-compatible response shape. |
| `components/dashboard/ColorDashboardClient.tsx` | ⚠️ Incomplete | Line 686 passes `limit={100}` to `<CommunityTrends>` (strip shows 20), but line 431 fetches `/api/analytics/community-trends/` **without** `?limit=100`, so the grid's `trendScores` only gets 20 scores — most colors still score 0. |
| `tests/lib/colorListOrder.test.ts` | ❌ Missing | Only the original featured test; no tiebreak tests. |

Part 2 (Tokyo videos) is NOT started:

| File | Status | Detail |
|------|--------|--------|
| `components/backgrounds/TokyoBackground.tsx` | ❌ Not done | `mediaFiles` has NO video entries (only images). `<video>` element missing `autoPlay muted loop playsInline`. No `video.muted = true` / `video.play()` for autoplay policy. |
| `lib/utils/deviceCapabilities.ts` | ❌ Not done | `supportsAnimatedBackgrounds()` excludes high-end phones (touch, no fine pointer, ~390px wide, not Android → returns `false`). |
| `public/assets/videos/tokyo_movie.mp4` (~17MB) | Exists on disk | Not referenced. |
| `public/assets/videos/tokyo_aerial_looped.mp4` (~17.7MB) | Exists on disk | Not referenced. |

Line endings: `TokyoBackground.tsx` is CRLF (per project constraint). `colorListOrder.ts`, `deviceCapabilities.ts`, `community-trends/route.ts`, `CommunityTrends.tsx`, `ColorDashboardClient.tsx`, `colorListOrder.test.ts` are LF. Preserve each file's existing line endings; no BOM.

---

## Decisions

1. **Part 1 approach:** Keep the existing sort architecture (`orderColorsForDisplay` already accepts `trendScores`). The fix is to (a) repair the corrupted `getColorId` return, (b) make the client fetch `?limit=100` so more colors get a score, and (c) add tiebreak tests. Do NOT add a user-facing sort dropdown — the user asked for most-picked to float to top automatically.
2. **Part 2 approach:** Restore both MP4s to `mediaFiles` (first in rotation), restore `<video>` attributes `autoPlay muted loop playsInline`, set `video.muted = true` and call `video.play()` after `video.load()` for autoplay-policy compliance on touch devices. Extend `supportsAnimatedBackgrounds()` with a high-end-phone rule: touch + `width >= 390` + `devicePixelRatio >= 2` returns `true`. Desktops (rule 1) already qualify.
3. **Do NOT modify:** `app/api/analytics/daily-aggregate/route.ts`, `app/community/page.tsx`, `CarColor` type, color data. Community page reads `trends`/`source`/`last_updated` — all preserved.
4. **Verification:** `npx tsc --noEmit`, `npx eslint` on changed files, `npx jest tests/lib/colorListOrder.test.ts`. No dev server/browser.

---

## Ordered task list

1. **Fix corrupted `getColorId`** in `lib/utils/colorListOrder.ts` line 4:
   - Replace `return \-\-` with `return \`${color.make}-${color.colorName}-${color.year ?? 'unknown'}\``.
   - Keep the tiebreak JSDoc + impl (make → colorName → year, nulls last) already present.
2. **Wire client fetch to use limit=100** in `components/dashboard/ColorDashboardClient.tsx` line 431:
   - Change `fetch('/api/analytics/community-trends/')` → `fetch('/api/analytics/community-trends/?limit=100')`.
3. **Add tiebreak tests** in `tests/lib/colorListOrder.test.ts`:
   - equal scores → ordered by make, then colorName (not raw id string which includes year)
   - same make+colorName, different years → year ascending, nulls last
   - featured wins over higher-scoring non-featured (existing behavior)
   - higher score wins over featured (existing behavior)
4. **Restore Tokyo videos** in `components/backgrounds/TokyoBackground.tsx`:
   - Add `'assets/videos/tokyo_movie.mp4', 'assets/videos/tokyo_aerial_looped.mp4'` to front of `mediaFiles`.
   - Restore `<video>` attributes: `autoPlay muted loop playsInline`. Keep `onLoadedData`/`onError`, className, style.
   - After `video.load()`, set `video.muted = true` and call `video.play()` (wrapped in try/catch) for autoplay policy on touch/high-end phones.
5. **Enable high-end phones** in `lib/utils/deviceCapabilities.ts` `supportsAnimatedBackgrounds()`:
   - Add rule: `if (isTouch && width >= 390 && window.devicePixelRatio >= 2) return true` (high-end phones incl. iPhone).
   - Keep desktop (rule 1), tablet (rule 2), Android 12+ (rule 3) rules unchanged.
6. **Verify:** `npx tsc --noEmit`, `npx eslint` on changed files, `npx jest tests/lib/colorListOrder.test.ts`. Report results; fix any errors.

---

## Risks / open questions

- Video files are ~17MB each; on metered/slow connections this could impact load. Mitigation: videos are only fetched on capable devices and load after a 2s delay (existing `setTimeout(enableMedia, 2000)`).
- Autoplay policy: browsers block unmuted autoplay; `muted` + `playsInline` + `video.muted = true` + `video.play()` is the standard compliant pattern.
- The `colorListOrder.ts` line 4 corruption (`\-\-`) must be fixed or `tsc` fails — this is the highest-risk item.
- None of the changes alter the public API shape consumed by `app/community/page.tsx`.

---

## Validation plan

- `npx tsc --noEmit` → 0 errors
- `npx eslint lib/utils/colorListOrder.ts components/dashboard/ColorDashboardClient.tsx components/seo/CommunityTrends.tsx app/api/analytics/community-trends/route.ts lib/utils/deviceCapabilities.ts components/backgrounds/TokyoBackground.tsx tests/lib/colorListOrder.test.ts` → 0 errors
- `npx jest tests/lib/colorListOrder.test.ts` → all tests pass (original + new tiebreak tests)
- Confirm `git worktree list` shows only main + pooled (already cleaned in prior session)
- Confirm CRLF preserved in `TokyoBackground.tsx`; LF preserved elsewhere; no BOM
