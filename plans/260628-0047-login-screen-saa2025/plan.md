---
title: "SAA 2025 Login — Backend & Integration (Track B)"
description: "Supabase Google OAuth, next-intl i18n, proxy route protection, wiring existing Login UI to real behavior."
status: completed
priority: P1
effort: 13h
branch: master
tags: [auth, supabase, oauth, i18n, next-intl, nextjs16, login]
created: 2026-06-28
completed: 2026-06-28
feature: F000
spec: docs/features/F001_Login/
system_docs:
  - plans/260628-0047-login-screen-saa2025/spec/system/architecture.md
  - plans/260628-0047-login-screen-saa2025/spec/system/permissions.md
---

# SAA 2025 Login — Backend & Integration Plan

Track A (UI) is **DONE** (`app/(auth)/login/**`). This plan covers Track B: Supabase auth,
next-intl i18n, route protection, and wiring the existing presentational components to real behavior.

## CRITICAL Next.js 16 notes (read before coding)
- **Middleware is renamed to `proxy.ts`** (root, exports `proxy()`). `middleware.ts` is deprecated.
  Supabase/next-intl examples online assume `middleware.ts` — adapt them. See `proxy.md` in next docs.
- Implementer MUST read `node_modules/next/dist/docs/` for: `proxy.ts`, route handlers, `cookies()` API,
  metadata — APIs differ from older Next. Per repo AGENTS.md.
- Keep every code file < 200 lines.

## Two-track structure (MoMorph rule)
Track A (UI) and Track B (this plan) are **parallel-runnable** — no `blocks`/`blockedBy` couples them.
Track B phases chain internally; cross-track wiring is isolated to Phase 5 (Integration).

## Locale mapping gotcha
UI `Locale` type is `"VN" | "EN"` (uppercase); next-intl + `NEXT_LOCALE` cookie use `"vi" | "en"`.
A mapping layer is required (Phase 2 owns it; Phase 5 consumes it).

## Phases

| # | Phase | File | Status | Depends on |
|---|-------|------|--------|-----------|
| 1 | Deps + env + Supabase clients | phase-01-deps-env-supabase-clients.md | completed | — |
| 2 | i18n setup (next-intl, catalogs, provider) | phase-02-i18n-next-intl-setup.md | completed | 1 |
| 3 | Supabase auth core (sign-in, callback, sign-out) | phase-03-supabase-auth-core.md | completed | 1 |
| 4 | proxy.ts route protection + /todo placeholder | phase-04-proxy-route-protection-todo.md | completed | 1, 3 |
| 5 | Integration — wire UI to auth + i18n | phase-05-integration-wire-ui.md | completed | 2, 3, 4 |
| 6 | Tests (unit + integration + 17 MoMorph cases) | phase-06-tests.md | completed | 5 |

## Key dependencies
- All phases depend on Phase 1 (clients + env + deps).
- Phase 4 needs Phase 3's server client + callback contract.
- Phase 5 is the single integration point (consumes 2, 3, 4).
- Phase 6 validates the wired result.

## Out of scope (recorded)
- Full `/todo` feature (placeholder only).
- Logout UI (sign-out action provided in Phase 3 but no button this screen).
- RBAC / roles (permissions.md: TBD).
- Manual Figma asset export: `public/login/{logo.png, root-further-logo.png, flag-vn.png}`
  (UI shows broken images until supplied — not a code task).

## Reports
`plans/260628-0047-login-screen-saa2025/reports/`
