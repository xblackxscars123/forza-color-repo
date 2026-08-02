# TODO: Cleanup & Audit Remediation

## Goal
Execute the recommended actions from the code audit to remove dead code, fix suspicious config, and clean debug output.

## Steps

### Phase 1: Remove Dead / Orphaned Code
- [x] 1.1 Verify orphaned components are truly never imported (comprehensive search incl. dynamic imports)
- [x] 1.2 Delete orphaned component files
- [x] 1.3 Delete duplicate `app/components/LoadingSpinner.js`
- [x] 1.4 Remove misplaced `scripts/route.ts` (unreachable Next.js API route)

### Phase 2: Config Fixes
- [x] 2.1 Fix suspicious env var `j67j_TURSO_DATABASE_URL` in `lib/db/db.ts`
- [x] 2.2 Remove hardcoded Gemini API key in `app/api/chat/route.ts` (security fix)
- [x] 2.3 Gate/gracefully handle Python-service-dependent routes when `PYTHON_API_URL` is unset (already handled via `isPythonApiAvailable()` in `lib/services/pythonApi.ts`)

### Phase 3: Content & Logging Cleanup
- [x] 3.1 Replace blog "coming soon" placeholder text
- [x] 3.2 Remove `[3D]` debug `console.log` statements in `WebGLPaintPreview.tsx`

### Phase 4: Verify
- [x] 4.1 Re-run `node maintenance/audit_unfinished.js` to confirm cleanup (WebGLPaintPreview `[3D]` logs gone; remaining findings are false positives / intentional CLI tooling)
- [x] 4.2 Confirm no hardcoded Gemini keys remain in source (`app/api/chat/route.ts`, both `scripts/generate-oem-colors*.js/.mjs` now use env vars + guard clauses)

## Additional notes
- `python-services` is gated by `isPythonApiAvailable()` — safe in production
- All `console.log` findings in `scripts/` are intentional CLI utilities (not shipped to browser bundle)
- Recommend **rotating/revoking the previously-exposed Gemini API key** since it was committed to git history

## Phase 5: Encryption Endpoint Remediation (security + redirect fix)
- [x] 5.1 Diagnosed `/api/encryption-key` redirect error → Vercel WAF challenges ALL `/api/*` routes in production (429 `X-Vercel-Mitigated: challenge`), not an app redirect
- [x] 5.2 Removed predictable static AES key (`(i * 7) % 256`) that was identical for all users
- [x] 5.3 Removed conflicting duplicate endpoint `/api/crypto-key` (hardcoded fallback secret `forza-color-repo-super-secret-key-2024` also removed)
- [x] 5.4 Fixed `lib/utils/encryption.ts` — was reading `data.key` but API returns `keyBase64` (silent failure); now pure client-side PBKDF2 derivation with stable per-browser salt
- [x] 5.5 Fixed `hooks/useOfflineStorage.ts` — `getOfflineColors()` had sync/async bug (always returned `[]`); now properly async
- [x] 5.6 Deleted `app/api/encryption-key/route.ts` and `app/api/crypto-key/route.ts` (server dependency no longer needed — fully offline-safe, no WAF dependency)
- [x] 5.7 `npm run type-check` passes (`tsc --noEmit` exit 0) after clearing stale `.next` build cache that still referenced the deleted routes
- [x] 5.8 `npm run build` passes (`next build` exit 0) — deferred `GEMINI_API_KEY` check from module load to request time in `app/api/chat/route.ts` (`getGeminiClient()`), so builds no longer fail when the env var is unset locally
- [x] 5.9 `/api/encryption-key` and `/api/crypto-key` no longer present in the production route table (build confirms only legitimate API routes remain)

## Phase 6: Final Verification & Dependency Repair
- [x] 6.1 Fixed type error in `lib/db/aggregationService.ts` (`getTopColors()` — implicit `any` on `result.rows.map(r => ...)`; annotated `Record<string, unknown>` and used `String()`/`Number()` coercions)
- [x] 6.2 Repaired corrupt `node_modules/@libsql/client` install (directory was empty — 0 entries, no package.json/types) via `npm install @libsql/client@^0.15.15 --no-save --legacy-peer-deps`
- [x] 6.3 Full production build passes: `next build` exit 0 — 57 static pages generated, all API routes compiled, type-checked successfully
