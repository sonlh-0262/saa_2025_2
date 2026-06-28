# Phase 3 — Supabase Auth Core (sign-in, OAuth callback, sign-out)

## Context Links
- Spec: `spec/login/technical-spec.md` (INT-001 SupabaseGoogleOAuth, FR-004/005, BR-001/002/003, SM-001), `screens/SCR-login/spec.md`
- Decisions: `clarifications.md` (signInWithOAuth google; all accounts; success→/todo; failure msg)
- System: `spec/system/architecture.md` (OAuth flow diagram), `spec/system/permissions.md`
- Next docs: `node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md`

## Overview
- **Priority:** P0 — core feature.
- **Status:** completed
- **Feature:** F000
- **Depends on:** Phase 1
- Implement the OAuth sign-in trigger, the `/auth/callback` route handler that exchanges the code for a
  session cookie, and a sign-out action. No UI wiring (Phase 5).

## Key Insights
- `signInWithOAuth({provider:'google', options:{redirectTo}})` is a **browser-client** call — runs in the Client Component, returns a `{ error }` or redirects.
- `redirectTo` must be `${origin}/auth/callback`. Use `window.location.origin` at call site (Phase 5) — keep the action signature accepting `redirectTo`.
- `/auth/callback` is **public** (permissions.md): unauthenticated request carrying `?code=` must be allowed through proxy (Phase 4 matcher must exclude it / allow it).
- Callback exchanges code via `supabase.auth.exchangeCodeForSession(code)` on the **server client**, then redirects to `next` param or `/todo`.
- Failure/cancel: Supabase may redirect back with `?error=` OR the browser call returns an error. Plan BOTH paths → inline message (Phase 5 reads `?error` query + client-side error state). Resolves the spec's Unresolved Q2.
- All Google accounts allowed (BR-001) — no domain/email check in app code.

## Requirements
**Functional**
- Sign-in helper triggering Google OAuth (browser).
- `GET /auth/callback` route handler: exchange code → set session cookie → redirect `/todo` (or `next`). On exchange failure → redirect `/login?error=oauth`.
- Sign-out server action (clears session) — provided for completeness; no button this screen.

**Non-functional**
- No secrets; only anon key + URL.
- Errors caught and surfaced as the fixed message (Phase 5 maps to UI text).

## Architecture
```
lib/auth/
  sign-in-google.ts  -> "use client" helper: createBrowserClient().auth.signInWithOAuth(...)
                        returns {error}; caller (Phase 5) handles loading/error
  sign-out.ts        -> "use server": server client signOut(); redirect('/login')
app/auth/callback/route.ts
  -> GET: read ?code, ?next; exchangeCodeForSession; redirect next||'/todo';
          on error redirect '/login?error=oauth'
```
Data flow:
1. UI click → `sign-in-google` (browser) → Supabase → Google consent → Supabase → `GET /auth/callback?code=`.
2. callback → server client exchange → session cookie set → 302 `/todo`.
3. error/cancel → `/login?error=oauth` → Phase 5 renders inline message.

## Related Code Files
**Create**
- `lib/auth/sign-in-google.ts`
- `lib/auth/sign-out.ts`
- `app/auth/callback/route.ts`

**Read for context**
- `lib/supabase/client.ts`, `lib/supabase/server.ts` (Phase 1)
- `app/(auth)/login/components/login-hero.tsx` (consumer contract: `onLoginClick`, `loading`)

## Implementation Steps
1. Read the Next 16 route-handlers doc (return type, `NextResponse.redirect`, reading `request.nextUrl.searchParams`).
2. `lib/auth/sign-in-google.ts` — accept `{ redirectTo }`; call browser client `signInWithOAuth`; return `{ error }`.
3. `app/auth/callback/route.ts` — `GET`: parse `code`+`next`; if no code → redirect `/login?error=oauth`; else server-client `exchangeCodeForSession(code)`; success → redirect `next||'/todo'`; failure → `/login?error=oauth`.
4. `lib/auth/sign-out.ts` — server action: `signOut()` then redirect `/login`.
5. Typecheck + build.

## Todo List
- [x] Read route-handlers doc
- [x] `lib/auth/sign-in-google.ts`
- [x] `app/auth/callback/route.ts` (success + error redirects)
- [x] `lib/auth/sign-out.ts`
- [x] build passes

## Success Criteria
- Hitting `/auth/callback` with no `code` → 302 to `/login?error=oauth`.
- Valid OAuth round-trip (manual, real Supabase) → session cookie set, lands on `/todo`.
- Cancel at Google → returns to `/login?error=oauth`.
- `signInWithGoogle` returns an error object on failure rather than throwing uncaught.

## Risk Assessment
| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| `exchangeCodeForSession` cookie write fails under Next 16 RSC/route rules | Med | High | Use server client built on route handler's cookie store; read cookies.md; test the no-code path in Phase 6 |
| Redirect URL not whitelisted in Supabase dashboard | Med | High | Document required redirect URL in `.env.example` comment + plan note; user configures dashboard |
| Open-redirect via `next` param | Med | Med | Validate `next` starts with `/` and is not protocol-relative before redirecting |
| PKCE/flow mismatch (`@supabase/ssr` defaults to PKCE) | Low | Med | Use ssr defaults end-to-end; do not mix flow types |

## Security Considerations
- Validate/whitelist `next` redirect target (relative-path only) — prevents open redirect.
- No email/domain leakage; rely on Supabase for account validation.
- Fixed user-facing error text — no raw Supabase error exposed to UI.

## Next Steps
- Phase 4 reuses the callback being public in its proxy matcher.
- Phase 5 wires `onLoginClick` → `sign-in-google` and reads `?error=oauth`.
