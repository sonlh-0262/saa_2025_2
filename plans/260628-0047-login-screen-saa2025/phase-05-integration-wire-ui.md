# Phase 5 — Integration: Wire UI to Auth + i18n

## Context Links
- Spec: `spec/login/technical-spec.md` (US001/002/003, BR-002/003, SM-001), `screens/SCR-login/spec.md` (UI states)
- Decisions: `clarifications.md` (inline error below button; loading/disabled states; locale switch)
- UI contract: `app/(auth)/login/page.tsx` + `components/{login-header,login-hero,login-footer}.tsx`
- Prior phases: Phase 2 (i18n), Phase 3 (auth), Phase 4 (proxy)

## Overview
- **Priority:** P0 — the cross-track merge point.
- **Status:** completed
- **Feature:** F000
- **Depends on:** Phase 2, Phase 3, Phase 4
- Single integration phase (MoMorph rule: cross-track wiring isolated here). Connect existing
  presentational components to real OAuth, real locale switching, and the inline error slot. Do NOT
  rebuild UI — edit in place, replace stubs.

## Key Insights
- `app/(auth)/login/page.tsx` is the controller: currently a `"use client"` stub with fake `setTimeout` loading and local `locale` state. Replace stub handlers with real ones; keep layout JSX intact.
- **Inline error slot does NOT exist yet** in `login-hero.tsx` (spec/SCR-login requires error below button, `role="alert"`). Add a minimal error render slot to `login-hero.tsx` via a new optional `error?: string` prop — additive, presentational, in-place edit.
- **Locale type mismatch:** header emits `"VN"|"EN"`; `set-locale` action + cookie use `"vi"|"en"`. Use Phase 2 `i18n/locale.ts` mapping at the boundary.
- Initial `locale` must come from the server cookie (not hardcoded `"VN"`). Read current locale (next-intl `useLocale()`), map to UI type for `LoginHeader`'s `locale` prop.
- Replace hardcoded VN strings in `login-hero.tsx` / `login-footer.tsx` with `useTranslations('login')`.
- `?error=oauth` query (from Phase 3 callback) → show inline error on mount; clear on retry click (BR-003).
- Loading state spans the whole OAuth redirect; since `signInWithOAuth` navigates away, `loading=true` stays until navigation — set it, do not reset on success.

## Requirements
**Functional**
- Click "LOGIN With Google" → `loading`/`disabled` true, call `sign-in-google` with `redirectTo=${origin}/auth/callback` (BR-002).
- On OAuth error (returned error OR `?error=oauth`) → inline message "Đăng nhập không thành công. Vui lòng thử lại." below button; re-enable button (BR-003, SM-001).
- Locale selector → call `set-locale` action with mapped bcp locale; UI refreshes to chosen language (US002).
- All visible login strings come from catalogs (VN default).

**Non-functional**
- Edits in place; no duplicate "enhanced" components; files stay < 200 lines.
- Error region `role="alert"`; button `aria-busy` already present.

## Architecture
```
page.tsx (client controller)
  - useLocale() -> map bcp->UI for LoginHeader.locale
  - onLocaleChange(ui) -> startTransition(() => setLocale(uiToBcp(ui)) action)  [Phase 2 action]
  - onLoginClick() -> setLoading(true); signInGoogle({redirectTo: origin+'/auth/callback'})
                      -> on {error} setError(t('error')); setLoading(false)
  - read ?error=oauth on mount -> setError(...)
  - pass error + loading + handlers down
login-hero.tsx (edit in place)
  - add `error?: string` prop -> render <p role="alert"> below button when present
  - swap hardcoded subtitle/tagline/button label for useTranslations('login')
login-footer.tsx (edit in place)
  - swap copyright for useTranslations('login')
login-header.tsx
  - keep API; locale prop now fed from server-derived value; onLocaleChange wired to action
```
Data flow: cookie→provider→`useTranslations`/`useLocale`→components; click→sign-in helper→Supabase; error→inline slot.

## Related Code Files
**Modify (in place)**
- `app/(auth)/login/page.tsx` (real handlers, server-derived locale, error state, `?error` read)
- `app/(auth)/login/components/login-hero.tsx` (add `error` slot; `useTranslations`)
- `app/(auth)/login/components/login-footer.tsx` (`useTranslations`)
- `app/(auth)/login/components/login-header.tsx` (wire `onLocaleChange` to action via page; option labels from catalog if desired)

**Read for context**
- `lib/auth/sign-in-google.ts` (Phase 3), `app/actions/set-locale.ts` + `i18n/locale.ts` (Phase 2)

## Implementation Steps
1. Add `error?: string` prop to `login-hero.tsx`; render `role="alert"` paragraph below the button when set; replace hardcoded strings with `useTranslations('login')` (subtitle, tagline, button idle label).
2. `login-footer.tsx` → `useTranslations('login').footer`.
3. `page.tsx`: import sign-in helper, set-locale action, locale mapping; derive initial UI locale from `useLocale()`; implement real `onLoginClick` (set loading, call helper, handle returned error) and `onLocaleChange` (map + call action in a transition); read `searchParams` `error=oauth` on mount → set error; pass `error`+`loading` to `LoginHero`.
4. Ensure clicking login clears any prior error first (BR-003).
5. Keep all existing layout JSX, styles, and `mm:` comments unchanged.
6. Typecheck + build + manual: VN/EN switch, click→Google redirect, simulate `?error=oauth`.

## Todo List
- [x] `login-hero.tsx`: error slot + `useTranslations`
- [x] `login-footer.tsx`: `useTranslations`
- [x] `page.tsx`: real onLoginClick (sign-in helper + error handling)
- [x] `page.tsx`: real onLocaleChange (mapping + set-locale action)
- [x] `page.tsx`: read `?error=oauth` on mount
- [x] error clears on retry
- [x] build + manual smoke passes

## Success Criteria
- Switching to EN re-renders all login text in English and persists across refresh (SC-003, SC-004).
- Click Login → button disabled + spinner, redirects to Google (SC-005).
- Return with `?error=oauth` → inline message visible, button re-enabled (SC-007).
- Default load (no cookie) → VN strings, "VN" in selector.

## Risk Assessment
| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Locale type mismatch VN/EN vs vi/en mis-wires selector | High | Med | Single mapping util (Phase 2 `i18n/locale.ts`); convert only at boundary |
| Editing UI files breaks Figma-accurate layout | Med | Med | Additive edits only; preserve JSX/styles/`mm:` comments; visual check |
| `loading` reset before redirect causes flicker | Low | Low | Leave loading=true on success path (page navigates away) |
| `useTranslations` in a Server vs Client component mismatch | Med | Med | These components are/stay `"use client"`; provider wraps in layout |

## Security Considerations
- `redirectTo` built from `window.location.origin` (no user input).
- Inline error uses fixed catalog text — never echoes raw Supabase error.

## Next Steps
- Hand wired result to Phase 6 (tester).
