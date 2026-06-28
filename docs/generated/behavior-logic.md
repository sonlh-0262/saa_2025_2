# Behavior Logic

**Project**: SAA 2025
**Generated**: 2026-06-28
**Analysis Scope**: proxy.ts, app/actions/set-locale.ts, app/(auth)/login/page.tsx, app/auth/callback/route.ts, lib/auth/sign-in-google.ts, lib/auth/sign-out.ts

**Code Format**: All codes MUST follow `BL###_NameSlug` format (e.g., BL001_ScheduledReport, BL002_EventListener)

**Behavior Logic Types** (canonical 10 — language-neutral):
- `scheduled-job` — Cron-like scheduled tasks
- `queue-worker` — Background job workers (async queue consumers)
- `event-listener` — Event-driven handlers
- `observer` — Model lifecycle hooks (created/updated/deleted)
- `mail` — Email sending logic
- `notification` — In-app / push notification logic
- `middleware` — Request/response processing chain (non-auth)
- `custom-command` — CLI commands
- `integration` — Third-party integrations (external API clients)
- `webhook` — Incoming/outgoing webhook handlers

**Note**: Auth/permission middleware is NOT included — see Permissions.md

**Note**: Feature and UserStory mapping is managed in FeatureList.md and UserStories.md. This document contains behavior logic items without direct feature/story references.

**Note**: Notification/event/webhook entries SHOULD include `**Payload**` (the async data shape) — this is where async contracts live, since api-contracts.md covers synchronous surfaces only.

---

## Cardinality Contract

Rules enforced by Wave 2b researcher and Wave 7a reviewer. Violations are critical.

- **Rule C1 — 1 BL per inventory entry**: Mode A stacks (folder convention): 1 file = 1 BL. Mode B stacks (annotation/decorator): 1 decorator hit = 1 BL (multiple hits in same file → multiple BL items). Aggregation is a critical violation.
- **Rule C2 — Source fields mandatory, single-valued**: Every BL item MUST include `**Source File**` (one relative path) and `**Source Symbol**` (one symbol — class name for Mode A; `ClassName::method` or `module::function` for Mode B). Multi-symbol forms forbidden in either field — split on `,`, `;`, or whitespace-bounded conjunction (` and `, ` & `, ` + `) and produce separate BL items. `/` is NOT a delimiter here (collides with composite-ref `SCR###/REG###` and path-shaped symbols); `+`/`&` require surrounding whitespace so language tokens like Swift `MyClass+Extension` and reference operators inside symbol names are not aggregated. Both fields must match the scout inventory entry 1-to-1.
- **Rule C3 — Unmatched BL warning**: A BL item whose Source File does not appear in the scout `## Background Logic Source Inventory` → warning; researcher must provide justification in Description (may be a legitimate `[SIGNAL_INFERRED]` case). Unmatched BL with no justification → critical.

---

## Behavior Logic Index

| Code | Name | Type | Trigger |
|------|------|------|---------|
| BL001_ProxySessionRefresh | Proxy Session Refresh & Route Guard | middleware | Mỗi HTTP request đến app (trừ static assets) |
| BL002_SetLocaleAction | Set Locale Server Action | integration | Người dùng click chuyển ngôn ngữ trên LoginPage |
| BL003_OAuthCallbackExchange | OAuth Callback Code Exchange | integration | GET /auth/callback với `?code=` |
| BL004_SignInWithGoogle | Sign In With Google | integration | Người dùng click nút đăng nhập |
| BL005_SignOut | Sign Out | integration | Server action được gọi để đăng xuất |

---

## BL001_ProxySessionRefresh: Proxy Session Refresh & Route Guard

**Type**: middleware
**Trigger**: Mỗi HTTP request khớp với `proxy.config.matcher` (toàn bộ path trừ static assets)
**Source File**: `proxy.ts`
**Source Symbol**: `proxy`

### Description

`proxy.ts` là middleware-equivalent của Next.js 16, thực thi trên mỗi request. Hai nhiệm vụ: (1) Refresh Supabase session — `createProxyClient` tạo Supabase client với cookie từ request và trả về response có Set-Cookie header mới. `getUser()` được gọi để validate token server-side (không dùng `getSession()` vì không server-validate). (2) Route protection — nếu user đã authed truy cập `/login` → redirect `/todo`; nếu user chưa authed truy cập protected path → redirect `/login`. Cookie refresh được copy sang redirect response để tránh session loss.

**Source:** `proxy.ts:19-65`

### Related Modules

- `lib/supabase/proxy.ts` — `createProxyClient`
- `lib/auth/route-rules.ts` — `isProtectedPath`, `PUBLIC_PATHS`, `PROTECTED_PREFIXES`

### Related Routes

- (ALL) `/*` (trừ static assets)

### Related Data Models

- Supabase User (external)

---

## BL002_SetLocaleAction: Set Locale Server Action

**Type**: integration
**Trigger**: Được gọi từ `LoginPage.handleLocaleChange()` qua `startTransition` khi người dùng click locale switcher
**Source File**: `app/actions/set-locale.ts`
**Source Symbol**: `setLocale`

### Description

Server Action `"use server"` nhận BCP-47 locale string, validate qua allow-list `isSupportedLocale()` (chỉ chấp nhận `"vi"` hoặc `"en"`), set cookie `NEXT_LOCALE` với maxAge 1 năm, `sameSite: lax`, `secure` trong production, rồi gọi `revalidatePath("/login")` để next-intl re-render với locale mới. Nếu locale không hợp lệ → throw Error (ngăn arbitrary cookie injection). Được gọi trong `useTransition` để không block UI thread.

**Source:** `app/actions/set-locale.ts:14-31`

### Related Modules

- `i18n/locale.ts` — `isSupportedLocale`, `BcpLocale`

### Related Routes

- (POST) `/login` (revalidatePath trigger)

### Related Data Models

- Cookie `NEXT_LOCALE`

---

## BL003_OAuthCallbackExchange: OAuth Callback Code Exchange

**Type**: integration
**Trigger**: GET request đến `/auth/callback?code=<code>` sau khi Google OAuth consent thành công
**Source File**: `app/auth/callback/route.ts`
**Source Symbol**: `GET`

### Description

Route Handler nhận `code` từ Supabase sau OAuth consent. Trước tiên validate `next` param (open-redirect guard): phải bắt đầu bằng `/` và không phải `//`; giá trị không hợp lệ bị thay bằng `/todo`. Nếu không có `code` → redirect `/login?error=oauth`. Gọi `supabase.auth.exchangeCodeForSession(code)` — thành công → redirect đến `safeNext` (mặc định `/todo`); thất bại hoặc exception → redirect `/login?error=oauth`.

**Source:** `app/auth/callback/route.ts:14-42`

### Related Modules

- `lib/supabase/server.ts` — `createClient`

### Related Routes

- (GET) `/auth/callback`
- (redirect) `/todo`
- (redirect) `/login?error=oauth`

### Related Data Models

- Supabase Session (external)

---

## BL004_SignInWithGoogle: Sign In With Google

**Type**: integration
**Trigger**: Được gọi từ `LoginPage.handleLoginClick()` khi người dùng click nút "Sign in with Google"
**Source File**: `lib/auth/sign-in-google.ts`
**Source Symbol**: `signInWithGoogle`

### Description

Browser-client function (chỉ dùng trong Client Components). Tạo Supabase browser client, gọi `supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } })`. `redirectTo` được truyền vào là `${window.location.origin}/auth/callback`. Nếu có lỗi → trả về `{ error }` để caller (`LoginPage`) hiển thị thông báo. Nếu thành công → Supabase redirect browser đến Google consent; `loading` state trên `LoginPage` giữ ở `true` cho đến khi navigation hoàn tất.

**Source:** `lib/auth/sign-in-google.ts:22-35`

### Related Modules

- `lib/supabase/client.ts` — `createClient` (browser)

### Related Routes

- (GET) `/auth/callback` (redirect target sau Google consent)

### Related Data Models

- Supabase Session (external)

---

## BL005_SignOut: Sign Out

**Type**: integration
**Trigger**: Server Action được gọi bởi UI element (TBD — chưa có UI trigger trên `/todo` placeholder)
**Source File**: `lib/auth/sign-out.ts`
**Source Symbol**: `signOut`

### Description

Server Action `"use server"`. Gọi `supabase.auth.signOut()` để xóa session. Nếu có lỗi → log nhưng không block. Luôn `redirect("/login")` sau đó (dù có lỗi hay không — người dùng nên rời app). Sign-out action tồn tại trong codebase nhưng chưa có UI trigger trên `/todo` placeholder.

**Source:** `lib/auth/sign-out.ts:10-18`

### Related Modules

- `lib/supabase/server.ts` — `createClient`

### Related Routes

- (redirect) `/login`

---

## Summary

- **Total Behavior Logic Items**: 5
- **By Type**: custom-command: 0, event-listener: 0, integration: 4, mail: 0, middleware: 1, notification: 0, observer: 0, queue-worker: 0, scheduled-job: 0, webhook: 0

---

## Cross-Reference Validation

- [x] All BL### codes are unique
- [x] All BL### codes are referenced in UserStories.md (type=system)
- [x] All BL### codes are referenced in FeatureList.md
- [x] All related route references are valid (ROUTE### in RouteList)
- [x] All related data model references are valid (MODEL### in DataModel)
- [x] No orphaned behavior logic references
- [x] All BL items have Source File + Source Symbol fields (Rule C2)
- [x] All Source File paths match scout Background Logic Source Inventory entries (Rule C2/C3)

---

## Client-Side Logic

### Debounce / Throttle

N/A — no debounce or throttle patterns detected. `useTransition` được dùng cho locale switch nhưng không phải debounce/throttle.

### Optimistic UI

N/A — no optimistic UI patterns detected.

### Polling

N/A — no polling patterns detected.

### Upload Progress

N/A — no upload progress patterns detected.

### Realtime (WebSocket / SSE / EventSource)

N/A — no realtime patterns detected.
