# SAA 2025 Login Screen — Full Takumi Cycle

**Date**: 2026-06-28 23:15
**Severity**: Medium (craft notes, not blocking)
**Component**: Authentication / Login UI
**Status**: Resolved

## What Happened

Completed a full greenfield takumi cycle for the SAA 2025 login feature: UI (Figma → Next.js via momorph-implement-design), backend (Supabase Google OAuth + session guards), 151 tests, reviewer sign-off. Feature is locked and ready for env config. Commit 46c6c41.

## The Brutal Truth

The work landed solid — no critical defects in source code — but revealed painful gaps in the test harness that ate hours: a tester subagent wrote tests without running them, pinned wrong dependency versions against React 19, and had stale mocks. That meant the orchestrator had to rebuild the test infra and fix 13 real test-quality bugs before anything could be trusted. Felt like forging a blade twice.

The other sting: MoMorph couldn't fetch Figma assets (get_media_files null, get_figma_image 500'd), so UI uses CSS gradients and inline SVG where possible. Four PNGs still need manual export — a gap we can't close programmatically. Not a disaster, but it breaks the "spec is authoritative" principle.

## Technical Details

### Architecture
- **UI (Track A)**: `app/(auth)/login/` — header (logo + locale picker VN/EN), hero (ROOT FURTHER logo + Google button), footer. Responsive, interactive states, all from momorph design.
- **Backend (Track B)**: `@supabase/ssr` for Google OAuth, `/auth/callback` with open-redirect guard, `proxy.ts` middleware (Next 16 breaking change), session refresh, route protection. next-intl i18n with NEXT_LOCALE cookie.
- **Tests**: 151 unit tests via vitest. All passing after test-infra rebuild.
- **Quality**: tsc clean, build clean, lint clean. Reviewer score 8.5/10 (zero critical findings).

### Key Decision Points
- **Auth pivot**: mid-clarification, user chose Supabase Auth over Auth.js v5 because of VN deployment constraints. @supabase/ssr cookie pattern locked in.
- **i18n scope**: full next-intl VN+EN stack now, not a stub.
- **SDD mode**: enabled project-wide (.claude/.tkm.json), spec language Vietnamese.

## What We Tried

1. **MoMorph asset fetch** — called get_media_files, get_figma_image; both failed server-side. Worked around with CSS gradients + inline SVG. Four PNGs (`logo`, `ROOT FURTHER`, `flag-vn`, `flag-en`) flagged for manual export.
2. **Test execution** — tester wrote tests but never ran them. Had to diagnose from output: wrong React deps (14 vs 19), vitest v1 + JSX in .ts setup, stale mocks (createClient spy leaked state). Fixed it all, re-ran, all passing.
3. **Locale switch pending state** — reviewer caught it; added loading state.
4. **Root page auth guard** — root wasn't checking session, caused double-hop + React 19 sync-redirect warning. Added guard, now clean.
5. **signOut error swallowing** — error thrown but never surfaced. Added error logging.

All fixes applied before final seal.

## Root Cause Analysis

The test failure chain broke on three fronts:

1. **Execution gap**: tester subagent had no runtime validation step. It wrote tests but never ran them. "Pending execution" is not execution.
2. **Dependency lock**: @testing-library/react@14 pinned against React 19; vitest v1 is pre-v2 syntax. Should have been caught by the planner's constraints handoff.
3. **Mock state leak**: `createClient` returned a fresh spy per call but tests didn't isolate state. Classic dependency-injection test smell.

For the asset fetch: MCP server works, endpoint responds, but get_media_files returned null and get_figma_image threw 500. Likely a Figma API rate limit or permissions issue on the server. Documented in feature spec for next pass.

## Lessons Learned

1. **Test execution is non-negotiable**: a tester that doesn't run its suite hasn't tempered anything. Always hand it back with "run it real." Pending ≠ passing.

2. **Next.js 16 docs are mandatory**: middleware → proxy.ts, cookies() → async. The planner caught this by reading node_modules/next/dist/docs (per AGENTS.md). Saved a day of headless debugging.

3. **MCP asset fetches have edges**: when get_media_files/get_figma_image fail, don't guess visual values. Fall back to CSS + inline SVG, flag for manual export, and move on. The specification is the design; if the spec says it's a logo, you substitute, not invent.

4. **Orchestrator owns test infra repair**: if a tester hands back untested code, the orchestrator can't just approve it. Test infra is a shared contract. Rebuild it, run it, only then seal.

5. **SDD mode + i18n stacking is real**: full next-intl stack (not stubbed) requires upfront routing work. Worth the cost — spec can stay Vietnamese-first, and UI is genuinely bilingual from day one.

## Next Steps

1. **Env config** (user): populate .env.local with Supabase URL and anon key; whitelist /auth/callback in Supabase dashboard; enable Google OAuth provider.

2. **Asset export** (user): export `public/login/{logo,root-further-logo,flag-vn,flag-en}.png` from Figma manually.

3. **Feature spec source-refs** (automation): run `/tkm:rebuild-spec --feature-specs` to fill source-to-fcode mapping in docs/features/F001_Login.

4. **Test stability** (for next cycle): lock tester workflow to require actual test execution (not stubbed) before sign-off. Add a pre-commit hook that runs vitest if test files are touched.

Branch: feat/login-screen-saa2025 · Ready to merge after env setup.
