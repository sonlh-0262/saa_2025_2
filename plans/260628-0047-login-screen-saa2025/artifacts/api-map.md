# API Map

## Endpoints by Domain

### Authentication (Supabase Auth — external calls từ app)

| Method | Path | Handler | Description |
|--------|------|---------|-------------|
| — | Supabase Auth SDK: `signInWithOAuth` | `lib/auth/sign-in-google.ts::signInWithGoogle` | Khởi động Google OAuth flow — browser redirect đến Supabase → Google consent. Không phải HTTP call trực tiếp; là Supabase JS SDK call. |
| — | Supabase Auth SDK: `exchangeCodeForSession` | `app/auth/callback/route.ts::GET` | Đổi authorization code → session cookie. Gọi từ server (Route Handler). |
| — | Supabase Auth SDK: `getUser` | `proxy.ts::proxy`, `app/todo/page.tsx::TodoPage`, `app/page.tsx::Home` | Validate session server-side. Gọi trên mỗi request (proxy) và trên page render. |
| — | Supabase Auth SDK: `signOut` | `lib/auth/sign-out.ts::signOut` | Xóa session. Server Action. |

**Source:** `lib/auth/sign-in-google.ts:27-33`, `app/auth/callback/route.ts:32`, `proxy.ts:25`, `lib/auth/sign-out.ts:13`

### i18n (Server Actions)

| Method | Path | Handler | Description |
|--------|------|---------|-------------|
| POST (Server Action) | `/login` (revalidatePath) | `app/actions/set-locale.ts::setLocale` | Set cookie `NEXT_LOCALE` (vi/en) + revalidate `/login`. Input validated against allow-list. |

**Source:** `app/actions/set-locale.ts:14-31`

### Internal Route Handlers

| Method | Path | Handler | Description |
|--------|------|---------|-------------|
| GET | `/auth/callback` | `app/auth/callback/route.ts::GET` | OAuth callback — nhận `?code=`, exchange session, redirect `/todo` hoặc `/login?error=oauth` |
| GET | `/` | `app/page.tsx::Home` | Root redirect — auth-aware: authed→`/todo`, unauthed→`/login` |
| GET | `/login` | `app/(auth)/login/page.tsx::LoginPage` | Login screen render |
| GET | `/todo` | `app/todo/page.tsx::TodoPage` | Protected placeholder page |

## Background Jobs

> Không có background jobs trong codebase. Tất cả logic đều là request-scoped hoặc server action.

| Code | Name | Type | Trigger | Schedule |
|------|------|------|---------|----------|
| — | — | — | — | — |

**No data** — không có scheduled jobs hay queue workers.

## Webhooks / External Calls

| Direction | Target / Source | Event / Endpoint | Description |
|-----------|----------------|------------------|-------------|
| outgoing | Supabase Auth | `signInWithOAuth({ provider: "google" })` | Khởi động Google OAuth, browser redirect đến Supabase Auth URL |
| outgoing | Supabase Auth | `exchangeCodeForSession(code)` | Đổi OAuth authorization code lấy session (server-to-Supabase) |
| outgoing | Supabase Auth | `getUser()` | Validate session token server-side (mỗi request qua proxy) |
| outgoing | Supabase Auth | `signOut()` | Revoke session |

**Note**: Tất cả outgoing calls đều là Supabase JS SDK calls, không phải raw HTTP. SDK quản lý endpoint cụ thể của Supabase project (cấu hình qua `NEXT_PUBLIC_SUPABASE_URL`).

**Source:** `lib/auth/sign-in-google.ts`, `app/auth/callback/route.ts`, `proxy.ts`, `lib/auth/sign-out.ts`
