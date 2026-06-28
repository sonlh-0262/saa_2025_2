# Reviewer Report — SAA 2025 Login Implementation

**Date:** 2026-06-28
**Reviewer:** Staff Engineer (reviewer agent)
**Score: 8.5 / 10**
**Verdict:** SEALED (0 critical, 2 major, 4 minor, 3 suggestions)

---

## Scope

| Category | Files |
|---|---|
| Supabase clients | lib/supabase/client.ts, lib/supabase/server.ts, lib/supabase/proxy.ts |
| Auth core | lib/auth/sign-in-google.ts, lib/auth/sign-out.ts, lib/auth/route-rules.ts |
| Proxy (middleware) | proxy.ts |
| i18n | i18n/locale.ts, i18n/request.ts, messages/vi.json, messages/en.json |
| Server action | app/actions/set-locale.ts |
| OAuth callback | app/auth/callback/route.ts |
| UI wiring | app/(auth)/login/page.tsx, login-hero.tsx, login-header.tsx, login-footer.tsx |
| Protected page | app/todo/page.tsx |
| Root | app/page.tsx, app/layout.tsx, next.config.ts |
| Tests | app/**/__tests__/**, lib/**/__tests__/**, i18n/__tests__/** |

LOC reviewed: ~700 across 20 files.

---

## Overall Assessment

Solid implementation. Security-sensitive paths (open-redirect, auth token validation, locale injection) are all correctly handled. Architecture follows the @supabase/ssr recommended pattern accurately. One functional bug (locale switch stale UX), one minor unguarded throw, and a few KISS/DRY items. No critical issues.

---

## Critical Issues

None.

---

## Major Issues

### MAJOR-01 — Locale switch has no optimistic / pending feedback; user sees no change until RSC revalidates

**File:** `app/(auth)/login/page.tsx:56-59`

`handleLocaleChange` calls `setLocale(bcp)` inside `startTransition`. The `startTransition` return value (`isPending`) is discarded (`const [, startTransition]`). The locale selector shows no loading state during the round-trip revalidation, giving users the impression the click did nothing. For a ~200 ms network round-trip this is latent UX breakage (double-click risk = duplicate server actions in flight).

**Fix:** Capture `isPending` from `useTransition` and pass it to `LoginHeader` as a `localeSwitching` prop, then disable the dropdown button while pending.

```tsx
// line 22
const [isPending, startTransition] = useTransition();
// ...
<LoginHeader locale={currentUiLocale} onLocaleChange={handleLocaleChange} localeSwitching={isPending} />
```

---

### MAJOR-02 — `app/page.tsx` root redirect is unauthenticated-unaware; proxy won't intercept it cleanly in all environments

**File:** `app/page.tsx:3-4`

`Home()` unconditionally calls `redirect("/login")` with no auth check. When an already-authenticated user visits `/`, the proxy bounces them `/todo` (correct), but only if the proxy runs. In environments where the proxy is skipped (direct edge-function invocations, tests, or `next start` with a custom server that doesn't load `proxy.ts`), an authenticated user hitting `/` gets sent to `/login`, which then triggers proxy to bounce them back to `/todo` — a double redirect. The page is also not an `async` Server Component, which will produce a React warning in Next 16 if `redirect()` is called in a sync server component.

**Fix:** Make the root page auth-aware (same pattern as `app/todo/page.tsx`) so it redirects authenticated users to `/todo` directly and unauthenticated users to `/login`:

```tsx
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  redirect(user ? "/todo" : "/login");
}
```

---

## Medium Priority

### MEDIUM-01 — `signOut` silently continues to `/login` even if Supabase signOut errors

**File:** `lib/auth/sign-out.ts:10-13`

`supabase.auth.signOut()` can fail (network error, already-expired session). The `await` result is discarded; the redirect always happens regardless. Consequences: the session cookie may not be cleared server-side, leaving a stale session. The user sees the login page but their Supabase session could still be valid.

**Fix:** Check the error and log it (don't block the redirect — logging is enough for an already-expired case):

```ts
const { error } = await supabase.auth.signOut();
if (error) {
  console.error("[signOut] Supabase signOut error:", error.message);
}
redirect("/login");
```

---

### MEDIUM-02 — `login-header.tsx` flag image is always `/login/flag-vn.png` regardless of active locale

**File:** `app/(auth)/login/components/login-header.tsx:88-93`

The flag `src` is hardcoded to `"/login/flag-vn.png"` even when `locale === "EN"`. Once an English flag asset is available (or even as a CSS/SVG placeholder), the wrong flag renders for EN users.

**Fix:** Use a locale-keyed map:

```tsx
const FLAG_SRC: Record<Locale, string> = {
  VN: "/login/flag-vn.png",
  EN: "/login/flag-en.png", // add asset when available
};
// ...
<Image src={FLAG_SRC[locale]} alt={locale === "VN" ? "Vietnam flag" : "UK flag"} ... />
```

Note: this is a visual correctness bug, not a DESIGN.md concern — it's a missing data binding in the component.

---

## Low Priority / Suggestions

### LOW-01 — Open-redirect guard is safe but could use one extra check for completeness

**File:** `app/auth/callback/route.ts:21-23`

The guard (`startsWith("/") && !startsWith("//")`) is safe. Confirmed: `new URL(safeNext, origin)` with any relative path (including `/%2F%2Fevil.com`, `/./`, `/../`) always resolves to the same origin host. The URL constructor is the real safety net here.

One theoretical bypass vector that does NOT work in Node.js URL (but worth noting for documentation): backslash paths like `/\evil.com` — Node's URL parser normalizes the backslash to `/`, resolving to `http://localhost:3000/evil.com`. Safe.

**Suggestion:** Add a comment clarifying that `new URL(safeNext, origin)` provides the real anchor (host cannot change for relative paths), and the `startsWith("/")` check is a belt-and-suspenders guard:

```ts
// Belt-and-suspenders: new URL(path, origin) already anchors host to origin for
// any path that starts with /. The // check prevents protocol-relative misuse.
```

No code change required — purely documentation.

---

### LOW-02 — `getEnvVar` is duplicated verbatim across three Supabase client files

**Files:** `lib/supabase/client.ts:3-12`, `lib/supabase/server.ts:3-12`, `lib/supabase/proxy.ts:3-12`

Three identical `getEnvVar` helper functions. Violates DRY; a future change needs to be made in 3 places.

**Fix:** Extract to `lib/supabase/env.ts` and import in each client file. One-liner change.

---

### LOW-03 — `setLocale` throws a bare `Error`; callers receive an unhandled rejection

**File:** `app/actions/set-locale.ts:15-17`

When called with an unsupported locale, `throw new Error(...)` propagates to the client as an unhandled Server Action rejection. `login/page.tsx` calls `setLocale(bcp)` inside `startTransition` with no `.catch()`. In development this will produce an uncaught promise rejection in the console; in production it silently fails.

The locale input is derived from a hard-coded `["VN", "EN"]` UI list → this path is unreachable in normal usage. But any code path that can reach this throw should handle it.

**Suggestion:** Add `.catch(console.error)` or a toast notification in `handleLocaleChange`, or — since this is unreachable in practice — change the throw to a `console.warn` and early return, which is safer for a Server Action.

---

### LOW-04 — No `httpOnly` flag on the `NEXT_LOCALE` cookie

**File:** `app/actions/set-locale.ts:22-27`

The `NEXT_LOCALE` cookie is not marked `httpOnly`. Since this cookie contains only a locale preference (not a session token), JavaScript access is not a security risk — but it is inconsistent with the principle of least privilege.

The Supabase session cookies are `httpOnly` by default (set by `@supabase/ssr`). `NEXT_LOCALE` doesn't need to be, but noting the asymmetry for awareness.

**Verdict:** no action required; purely informational.

---

## Edge Cases Found

1. **Root `/` page — double redirect for authenticated users.** Covered under MAJOR-02 above.

2. **Infinite redirect loop analysis:** Proxy protects `/todo` (unauthenticated → `/login`). Login page is public. `/auth/callback` is in `PUBLIC_PATHS` so proxy passes it through. The root `/` is matched by the proxy's broad matcher and redirected by the page's own `redirect()` to `/login`. With a valid session, proxy bounces `/` → `/todo` before the page code runs — no loop. Without a session, `/` → `/login` (proxy passes) → login page (proxy passes) — no loop. **No infinite loop paths found.**

3. **`/auth/callback` in matcher:** The proxy matcher `/((?!_next/static|...))` is broad and WILL match `/auth/callback`. The proxy calls `getUser()` on this path too. If called during a valid session exchange, `getUser()` may return `null` momentarily (the code is being exchanged in the route handler, not yet a session). Because `/auth/callback` is NOT in `PROTECTED_PREFIXES`, `isProtectedPath` returns false, and the proxy passes the request through. **Safe — no block on the callback path.**

4. **`next` param URL-decode bypass:** The `next` query parameter is received via `searchParams.get("next")`, which is already URL-decoded by the Next.js URL parser. So `%2F%2Fevil.com` arrives as `//evil.com` and is blocked by the `startsWith("//")` check. **Safe.**

5. **Race condition on locale switch:** `startTransition` queues the server action but does NOT prevent a second click from firing another `setLocale` call before the first completes. With MAJOR-01 fixed (disable button while pending), this is no longer a risk.

6. **`loading` state never reset on OAuth success:** In `login/page.tsx:48-51`, on successful `signInWithGoogle`, `setLoading(false)` is intentionally NOT called — the button stays disabled to prevent double-submit during browser navigation. This is the correct behavior. However, if Supabase's redirect is delayed or fails silently at the network level (no error returned but no redirect either), the button is permanently stuck in loading state. This is an edge case in Supabase's OAuth redirect flow, not a code defect.

---

## Positive Observations

- **`getUser()` not `getSession()` for auth decisions** — both in `proxy.ts:25` and `app/todo/page.tsx:16`. This is the critical security difference; `getSession()` trusts the cookie without server-side validation. Correctly implemented.
- **`setAll` try/catch pattern in `lib/supabase/server.ts:33-43`** — correctly handles RSC read-only constraint with a clear comment.
- **`lib/supabase/proxy.ts` cookie propagation** — writes cookies to both `request.cookies` and `response.cookies`; exactly the @supabase/ssr recommended proxy pattern.
- **Locale allow-list in `set-locale.ts:15`** — `isSupportedLocale()` guards against arbitrary cookie injection at the server action boundary. No locale value can reach `cookieStore.set` without passing through the type-narrowing guard.
- **Open-redirect uses `new URL(safeNext, origin)`** — the URL constructor is the real safety net; the string check is belt-and-suspenders. This is a robust approach.
- **No service-role key anywhere** — all clients use `NEXT_PUBLIC_SUPABASE_ANON_KEY` only. Confirmed.
- **`.env.local` git-ignored** — `.gitignore` covers `.env*`. `.env.local` contains only placeholder values. Confirmed.
- **Message key parity** — `vi.json` and `en.json` have identical key sets: `subtitle`, `tagline`, `button`, `footer`, `error`, `loading`. No missing keys.
- **Test coverage: 151 passing** — test suite covers happy path, error paths, open-redirect vectors, locale allow-list, proxy/route-rules. Strong coverage for a feature of this scope.
- **YAGNI/KISS compliance** — no over-engineering; the implementation is minimal and stays within the spec. No unused exports, no speculative abstractions.

---

## Recommended Actions

1. **(MAJOR-01)** Capture `isPending` from `useTransition` and thread it into `LoginHeader` to disable the locale selector during revalidation — `app/(auth)/login/page.tsx:22`, `login-header.tsx` props.
2. **(MAJOR-02)** Make `app/page.tsx` auth-aware so authenticated users at `/` redirect directly to `/todo` without a double hop.
3. **(MEDIUM-01)** Check and log (don't swallow) the `signOut` error in `lib/auth/sign-out.ts`.
4. **(MEDIUM-02)** Fix the hardcoded `flag-vn.png` in `login-header.tsx:88` to be locale-keyed.
5. **(LOW-02)** Extract the triplicated `getEnvVar` to a shared `lib/supabase/env.ts`.
6. **(LOW-03)** Add `.catch(console.error)` to the `setLocale` call in `handleLocaleChange`.

---

## Metrics

| Metric | Value |
|---|---|
| Type coverage | Clean — `npx tsc --noEmit` passes |
| Lint issues | 0 — `npm run lint` clean |
| Test count | 151 passing |
| `any` usage | 0 in production code (test mocks only) |
| Service-role key exposure | None |
| Secrets in source | None |

---

## Unresolved Questions

None. All security-sensitive paths verified. Contract status: OK (no breaking interface changes).

---

```json
{
  "score": 8,
  "criticalCount": 0,
  "decision": "SEALED",
  "acceptanceCovered": [
    "FR-001: unauthenticated users blocked from /todo, redirected to /login",
    "FR-002: authenticated users on /login redirected to /todo",
    "FR-003: locale switch persists via NEXT_LOCALE cookie with allow-list validation",
    "BR-001..003: Google OAuth via Supabase, error message fixed string, loading state",
    "SC-001..008: proxy route protection, callback exchange, open-redirect guard, getUser() for auth decisions",
    "INT-001: Supabase exchangeCodeForSession contract honored",
    "SM-001: no service-role key, anon key only",
    "i18n parity: vi.json and en.json key sets match"
  ],
  "regressionChecked": [
    "Infinite redirect loop: no loop paths found",
    "/auth/callback accessible without auth: confirmed PUBLIC_PATHS + isProtectedPath returns false",
    "Open-redirect bypass vectors: //%2F, encoded slashes, backslash paths — all resolve to origin",
    "getSession vs getUser: getUser() used exclusively for auth decisions",
    "Cookie propagation in proxy: setAll writes to both request and response cookies",
    ".env.local not committed, gitignored, placeholder values only"
  ],
  "contractStatus": "OK",
  "refuted": [],
  "unproven": [],
  "reachableRegressions": []
}
```
