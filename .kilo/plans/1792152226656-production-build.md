# Plan: Run production build to verify end-to-end compilation

**Goal:** Run `npm run build` (Next.js production build) as final verification that all implemented changes compile cleanly for production.

## Context

The implementation agent completed all tasks from plan `.kilo/plans/1790050884915-popular-colors-tokyo-video.md` and verified with:
- `tsc --noEmit` — 0 errors
- `eslint` on changed files — 0 errors (2 pre-existing warnings on unrelated `err` var)
- `jest tests/lib/colorListOrder.test.ts` — 5/5 pass

Remaining: run the actual production build (`next build`) to confirm everything compiles end-to-end including route handlers, client components, and asset references.

## Ordered tasks

1. **Run `npm run build`** (Next.js `next build`) — verify production compilation succeeds with 0 errors.
2. **If build fails** — fix any errors reported (likely in the edited files: `colorListOrder.ts`, `ColorDashboardClient.tsx`, `TokyoBackground.tsx`, `deviceCapabilities.ts`, `colorListOrder.test.ts`).
3. **Report result** — pass/fail and any errors.

## Files changed (already implemented, no further edits needed unless build fails)

- `lib/utils/colorListOrder.ts` — fixed corrupted `getColorId` return; tiebreak impl present
- `components/dashboard/ColorDashboardClient.tsx` — fetch now `?limit=100`
- `tests/lib/colorListOrder.test.ts` — 4 new tiebreak tests added
- `components/backgrounds/TokyoBackground.tsx` — MP4s added to `mediaFiles`, video attrs restored, muted+play logic added
- `lib/utils/deviceCapabilities.ts` — high-end-phone rule added

## Validation

- `npm run build` exits 0 with no build errors
- No new `tsc` or `eslint` errors introduced

## Notes

- Do NOT commit or push.
- Do NOT modify `app/api/analytics/daily-aggregate/route.ts`, `app/community/page.tsx`, `CarColor` type, or color data.
- Preserve CRLF in `TokyoBackground.tsx`; LF elsewhere; no BOM.