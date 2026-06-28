# Phase 4 — proxy.ts Route Protection + /todo Placeholder

## Context Links
- Spec: `spec/login/technical-spec.md` (FR-001/002, DEC-001 AuthRedirectRouting), `spec/login/edge-cases.md`
- System: `spec/system/permissions.md` (route protection table), `spec/system/architecture.md` (middleware layer)
- Decisions: `clarifications.md` (route protection + minimal /todo placeholder)
- **Next docs (MUST read):** `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md`

## Overview
- **Priority:** P0
- **Status:** completed
- **Feature:** F000
- **Depends on:** Phase 1, Phase 3
- Implement session refresh + route protection in Next 16 `proxy.ts` (NOT `middleware.ts`), and add a
  minimal authenticated `/todo` placeholder page as the post-login target.

## Key Insights
- **Next 16 BREAKING:** middleware file is `proxy.ts` at root, exports `proxy(request: NextRequest)` (or default). `middleware.ts` is deprecated. Every Supabase "middleware" snippet must be ported into `proxy.ts`.
- `proxy` must do TWO things per request: (1) refresh session via `supabase.auth.getUser()` using the Phase-1 `lib/supabase/proxy.ts` request/response cookie adapter; (2) enforce redirects.
- Redirect rules (permissions.md / DEC-001):
  - unauthenticated + protected (`/todo`) → `/login`
  - authenticated + `/login` → `/todo`
  - `/login`, `/auth/callback` → always allowed (public)
- The response object returned by the Supabase proxy adapter carries refreshed cookies — redirects must be built from / copy that response's cookies, or refreshed session is lost.
- `/todo` page is a Server Component; it can also defensively read the session, but proxy is the gate.

## Requirements
**Functional**
- `proxy.ts` matcher covers app routes, excludes static assets + `_next` + `favicon`.
- Enforce the four-row protection table.
- `/todo` placeholder page renders for authenticated users (minimal content + greeting).

**Non-functional**
- Session refreshed on every matched request (edge-case: expiry → refresh; refresh-fail → `/login`).
- < 200 lines per file; redirect rule logic extractable to a small helper if `proxy.ts` grows.

## Architecture
```
proxy.ts (root)
  -> build supabase proxy client (lib/supabase/proxy.ts) bound to req + a NextResponse
  -> const { data: { user } } = await supabase.auth.getUser()
  -> apply rules:
       path==='/login' && user        -> redirect /todo (carry cookies)
       isProtected(path) && !user      -> redirect /login (carry cookies)
       else                            -> return response (refreshed)
  -> export const config = { matcher: [...] }   // exclude _next, static, favicon, public assets
app/(app)/todo/page.tsx (or app/todo/page.tsx)
  -> Server Component placeholder; reads user via lib/supabase/server.ts; shows "Đăng nhập thành công" + email
```
Data flow: request -> proxy (refresh + gate) -> either redirect or render target page.

## Related Code Files
**Create**
- `proxy.ts` (root)
- `lib/auth/route-rules.ts` (small helper: `isProtected(path)`, `isPublic(path)`) — optional, keeps proxy small
- `app/todo/page.tsx` (placeholder)

**Read for context**
- `lib/supabase/proxy.ts`, `lib/supabase/server.ts` (Phase 1)
- `app/auth/callback/route.ts` (Phase 3 — callback must stay public)
- `proxy.md` (Next 16)

## Implementation Steps
1. Read `proxy.md` fully — confirm export name, `config.matcher` syntax, `NextResponse` cookie handling in Next 16.
2. `lib/auth/route-rules.ts` — `PUBLIC=['/login','/auth/callback']`, `PROTECTED_PREFIXES=['/todo']`; helpers.
3. `proxy.ts` — build supabase proxy client; `getUser()`; apply rules; ensure redirects copy refreshed cookies; export `config.matcher` excluding `_next/static`, `_next/image`, `favicon.ico`, `*.png|svg|jpg`, and `/login` assets.
4. `app/todo/page.tsx` — Server Component: read user (server client); render minimal placeholder (title + user email); if no user, the proxy already redirected (defensive null-guard only).
5. Verify `app/page.tsx` (`redirect('/login')`) still composes correctly with proxy (unauthenticated → `/login` allowed; authenticated hitting `/` → `/login` → proxy bounces to `/todo`). Consider redirecting `/` based on auth, or leave as-is (documented).
6. Typecheck + build + manual smoke (logged-out `/todo`→`/login`; after login `/login`→`/todo`).

## Todo List
- [x] Read Next 16 proxy.md
- [x] `lib/auth/route-rules.ts`
- [x] `proxy.ts` (refresh + gate + matcher, cookies carried)
- [x] `app/todo/page.tsx` placeholder
- [x] Verify `/` redirect composition
- [x] build + manual smoke passes

## Success Criteria
- Logged-out GET `/todo` → 302 `/login` (SC: edge-case row 4).
- Logged-in GET `/login` → 302 `/todo` (SC-002, SC-008).
- `/auth/callback` reachable while logged-out (not bounced).
- Session cookie present after a navigation that triggered refresh.

## Risk Assessment
| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Writing `middleware.ts` out of habit (deprecated in 16) | High | High | Step 1 reads proxy.md; plan title + plan.md flag the rename |
| Redirect drops refreshed cookies → session lost / loops | Med | High | Build redirect `NextResponse` from the adapter's response; copy cookies; test no infinite loop |
| Matcher catches `/auth/callback` and bounces it | Med | High | Explicitly treat callback as public in rules; verify in smoke |
| Matcher over-broad → static assets hit Supabase each load | Med | Low | Exclude `_next`, images, favicon in `config.matcher` |
| next-intl also wants middleware → two concerns in `proxy.ts` | Med | Med | Phase 2 chose cookie-only i18n (no i18n middleware); if needed, compose inside this single `proxy.ts` |

## Security Considerations
- `getUser()` (validates token server-side) — NOT `getSession()` alone — for the auth gate.
- Protected-prefix list is the allow/deny source of truth; future routes added here.

## Next Steps
- Phase 5 relies on proxy bouncing authenticated users off `/login` (so UI need not duplicate that guard).
- Phase 6 tests the redirect matrix.
