# Phase 1 — Dependencies, Env Scaffolding & Supabase Clients

## Context Links
- Spec: `spec/login/technical-spec.md` (INT-001, assumptions), `spec/system/architecture.md` (Auth Integration layer)
- Decisions: `clarifications.md` (Supabase Auth + `@supabase/ssr`; env keys; secrets never committed)
- Next docs: `node_modules/next/dist/docs/01-app/03-api-reference/04-functions/cookies.md`

## Overview
- **Priority:** P0 — foundation for all Track B work.
- **Status:** completed
- **Feature:** F000
- Install auth + i18n deps, scaffold env, and create the two Supabase clients (browser + server)
  plus a shared cookie/env helper. No UI wiring here.

## Key Insights
- `@supabase/ssr` is the App-Router-correct pattern (cookie sessions, not localStorage) — avoids SSR breakage.
- App uses ONLY `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Google client id/secret live in the Supabase dashboard, **not** the repo.
- Next 16 `cookies()` is async — the server client's cookie adapter must `await cookies()`.
- File-size rule (<200 lines): keep each client in its own file.

## Requirements
**Functional**
- Browser client factory for Client Components.
- Server client factory for Server Components / Route Handlers / `proxy.ts` (cookie-backed).
- `.env.example` documenting required vars (placeholders only).

**Non-functional**
- No secrets committed. `.env.local` git-ignored (verify `.gitignore`).
- Typed client (TypeScript), reusable across phases.

## Architecture
```
lib/supabase/
  client.ts   -> createBrowserClient(URL, ANON)         [browser]
  server.ts   -> createServerClient(URL, ANON, {cookies}) [RSC/route handler; await cookies()]
  proxy.ts    -> createServerClient bound to NextRequest/NextResponse cookies (used by root proxy.ts)
```
Data flow: env vars -> client factory -> `supabase.auth.*` calls (consumed in Phases 3-5).

## Related Code Files
**Create**
- `lib/supabase/client.ts`
- `lib/supabase/server.ts`
- `lib/supabase/proxy.ts` (request/response cookie adapter for root proxy)
- `.env.example`

**Modify**
- `package.json` (deps via install)
- `.gitignore` (confirm `.env*.local` ignored; add if missing)

**Read for context**
- `app/layout.tsx`, `tsconfig.json` (path alias `@/*` → repo root)

## Implementation Steps
1. Read `node_modules/next/dist/docs/.../cookies.md` to confirm Next 16 async `cookies()` signature.
2. Install: `npm i @supabase/ssr @supabase/supabase-js`.
3. Create `lib/supabase/client.ts` — `createBrowserClient` from env (`@/lib/supabase/client`).
4. Create `lib/supabase/server.ts` — `createServerClient` with `getAll`/`setAll` over `await cookies()`; wrap `setAll` in try/catch (RSC may be read-only).
5. Create `lib/supabase/proxy.ts` — `createServerClient` bound to `request.cookies` + a mutable `NextResponse` (consumed by Phase 4's root `proxy.ts`).
6. Add `.env.example` with `NEXT_PUBLIC_SUPABASE_URL=` and `NEXT_PUBLIC_SUPABASE_ANON_KEY=` placeholders + comment that real values go in `.env.local`.
7. Confirm `.gitignore` ignores `.env*.local`; add line if absent.
8. Typecheck: `npx tsc --noEmit`.

## Todo List
- [x] Read Next 16 cookies doc
- [x] Install `@supabase/ssr` + `@supabase/supabase-js`
- [x] `lib/supabase/client.ts`
- [x] `lib/supabase/server.ts`
- [x] `lib/supabase/proxy.ts`
- [x] `.env.example`
- [x] Verify `.gitignore`
- [x] `tsc --noEmit` passes

## Success Criteria
- All three clients import and typecheck with no errors.
- `.env.example` present; no real keys anywhere in tree (`git grep` for key prefixes returns nothing).
- `npm run build` does not fail on missing modules.

## Risk Assessment
| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Online `@supabase/ssr` examples assume `middleware.ts` cookie API | High | Med | `proxy.ts` adapter built here in Phase 1, consumed Phase 4 — flagged explicitly |
| Next 16 async `cookies()` breaks copied server-client snippet | Med | Med | Read the doc first (step 1); `await cookies()` |
| Missing env at runtime → opaque crash | Med | Med | Factory throws a clear error if env undefined |

## Security Considerations
- Anon key is public-safe by design; still never commit `.env.local`.
- No service-role key anywhere in the app.

## Next Steps
- Unblocks Phases 2, 3, 4. Phase 4 imports `lib/supabase/proxy.ts`.
