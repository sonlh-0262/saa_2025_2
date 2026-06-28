# Route List

**Project**: SAA 2025
**Generated**: 2026-06-28

## Backend Routes

### File: app/auth/callback/route.ts

| Method | Path | Handler | Middleware |
|--------|------|---------|------------|
| GET | /auth/callback | `GET` (Route Handler) — `app/auth/callback/route.ts` | proxy (session refresh); public path — không yêu cầu auth |

**Source:** `app/auth/callback/route.ts`

## Frontend Routes/Pages

### File: app/(auth)/login/page.tsx

| Path | Component | Route Name |
|------|-----------|------------|
| /login | `LoginPage` | login |

**Source:** `app/(auth)/login/page.tsx`

### File: app/page.tsx

| Path | Component | Route Name |
|------|-----------|------------|
| / | `Home` (root redirect) | root |

**Source:** `app/page.tsx`

### File: app/todo/page.tsx

| Path | Component | Route Name |
|------|-----------|------------|
| /todo | `TodoPage` | todo |

**Source:** `app/todo/page.tsx`

## Proxy Matcher

`proxy.ts` áp dụng cho tất cả các path, **ngoại trừ**:
- `_next/static` — static build assets
- `_next/image` — image optimization
- `favicon.ico`, `sitemap.xml`, `robots.txt`
- File assets: `*.png`, `*.jpg`, `*.jpeg`, `*.svg`, `*.ico`, `*.webp`

**Source:** `proxy.ts:54-65`

## Route Protection Summary

| Path | Visibility | Auth Required | Proxy Behavior |
|------|------------|---------------|----------------|
| `/login` | Public | Không | Nếu đã authed → redirect `/todo` |
| `/auth/callback` | Public | Không | Pass through (code exchange) |
| `/` | Public | Không | Redirect `/todo` (authed) hoặc `/login` (unauthed) |
| `/todo` | Protected | Có | Nếu chưa authed → redirect `/login` |

**Source:** `lib/auth/route-rules.ts`, `proxy.ts`

## Summary

| Category | Count |
|----------|-------|
| Backend Routes (Route Handlers) | 1 |
| Frontend Pages (App Router) | 3 |
| Server Actions | 1 (`/app/actions/set-locale`) |
| Total | 5 |
