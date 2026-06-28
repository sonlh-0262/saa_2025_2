# Phase 6 — Tests (unit + integration + MoMorph acceptance)

## Context Links
- Spec: `spec/login/technical-spec.md` (SC-001..SC-008, US001/002/003), `spec/login/edge-cases.md`
- MoMorph test cases (CSV via `download_test_cases`) — 17 cases; IDs cited in `clarifications.md`
- Prior phases: 1–5

## Overview
- **Priority:** P1
- **Status:** completed
- **Feature:** F000
- **Depends on:** Phase 5
- Establish a test runner (none exists yet — repo has no test deps) and prove the testable units +
  redirect matrix + locale behavior. The 17 MoMorph cases are acceptance criteria.

## Key Insights
- No test framework installed. Add Vitest (fast, ESM/TS-native, fits Next 16) + React Testing Library for component tests. Decide with reviewer if Playwright is wanted for true e2e OAuth (real Google flow can't be fully automated — treat SC-006 as manual/staging).
- Pure-logic units are the highest-value automated targets: route-rules (`isProtected`/`isPublic`), locale mapping (`uiToBcp`/`bcpToUi`), callback no-code branch, `next` redirect validation.
- Real Google OAuth round-trip (SC-006) and Supabase session refresh need staging + real creds → manual/acceptance, not unit. Do NOT mock Supabase to fake a green build (repo rule).
- proxy redirect logic testable by invoking the rule helper with synthetic (path, user?) inputs — keeps it deterministic without spinning the full edge runtime.

## Requirements
**Functional (test coverage)**
- Unit: `route-rules` matrix, `locale` mapping incl. fallback to `vi`, `next`-param open-redirect guard.
- Integration: `/auth/callback` no-code → `/login?error=oauth`; locale cookie set via `set-locale` action.
- Component: `LoginHero` renders inline error when `error` prop set (`role="alert"`); button disabled while `loading`.
- Acceptance (manual/staging): SC-006 happy OAuth, session refresh on expiry.

**Non-functional**
- No fake/mock data to force green. Failing tests fixed, not skipped.

## Architecture / Test Matrix
| Level | Target | Cases |
|-------|--------|-------|
| Unit | `lib/auth/route-rules.ts` | logged-out+/todo→protected; logged-in+/login→bounce; /login,/auth/callback public |
| Unit | `i18n/locale.ts` | VN↔vi, EN↔en, missing→vi (BR-004) |
| Unit | callback `next` guard | rejects `//evil.com`, `http://`, accepts `/todo` |
| Integration | `app/auth/callback/route.ts` | GET no code → 302 `/login?error=oauth` |
| Integration | `app/actions/set-locale.ts` | sets `NEXT_LOCALE`; rejects value outside allow-list |
| Component | `login-hero.tsx` | error slot visible + `role="alert"`; loading→disabled+`aria-busy` |
| Component | `login-header.tsx` | dropdown opens; selecting EN calls `onLocaleChange('EN')` |
| Manual/Staging | full OAuth | SC-006 success→/todo; SC-007 cancel→error; session refresh edge case |

## MoMorph 17 test cases → coverage map
- View login screen / static elements (US001, logo non-interactive, footer static) → component render tests.
- Default locale VN, switch VN/EN, persist (US002, BR-004) → locale unit + set-locale integration + manual.
- Button hover/disabled/loading states → component test (disabled+aria-busy) + manual (hover shadow).
- OAuth success→/todo, cancel→inline error → callback integration + manual/staging.
- Authenticated→/login redirect, unauthenticated→/todo redirect (f62b0c97, 45278c06) → route-rules unit.
- Logo/footer non-interactive → component (no handlers) test.
Implementer/tester: pull the CSV and check each of the 17 IDs against this map; any uncovered ID gets a test or a documented manual step.

## Related Code Files
**Create**
- `vitest.config.ts`, test setup file
- `lib/auth/__tests__/route-rules.test.ts`
- `i18n/__tests__/locale.test.ts`
- `app/auth/callback/__tests__/route.test.ts`
- `app/(auth)/login/components/__tests__/login-hero.test.tsx`
- `app/(auth)/login/components/__tests__/login-header.test.tsx`
- `docs` or report: manual acceptance checklist for SC-006/SC-007/refresh

**Modify**
- `package.json` (add `test` script + Vitest/RTL dev deps)

## Implementation Steps
1. With reviewer, confirm Vitest (+ RTL) as the runner; install dev deps; add `test` script.
2. Write unit tests (route-rules, locale, next-guard).
3. Write integration tests (callback no-code, set-locale allow-list).
4. Write component tests (hero error slot + loading; header dropdown).
5. Download the 17 MoMorph cases; map each to a test or manual step; fill gaps.
6. Run `npm test`; fix real failures (no skips/mocks-to-pass); document SC-006 as manual/staging.
7. Hand to reviewer.

## Todo List
- [x] Choose + install runner (Vitest + RTL)
- [x] Unit: route-rules / locale / next-guard
- [x] Integration: callback no-code / set-locale
- [x] Component: hero error + loading / header dropdown
- [x] Map all 17 MoMorph cases
- [x] `npm test` green (no faked passes)
- [x] Manual acceptance checklist for OAuth happy/cancel + refresh

## Success Criteria
- All automated tests pass without mocks-to-pass or skipped failures.
- Every one of the 17 MoMorph cases maps to a passing test or a documented manual step.
- Redirect matrix + locale fallback + inline-error rendering proven automatically.

## Risk Assessment
| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Real OAuth can't be unit-tested | High | Low | Mark SC-006 manual/staging; cover deterministic units instead |
| Temptation to mock Supabase to force green | Med | High | Repo rule forbids; test logic units, keep OAuth manual |
| No runner configured for Next 16 + RTL | Med | Med | Vitest + jsdom; confirm transform for TS/JSX |

## Security Considerations
- `next`-param open-redirect test is a security regression guard — keep it.

## Next Steps
- On green, project-manager updates roadmap/changelog; reviewer final pass.
