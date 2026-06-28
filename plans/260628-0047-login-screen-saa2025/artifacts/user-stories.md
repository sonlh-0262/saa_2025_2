# User Stories

**Project**: SAA 2025
**Generated**: 2026-06-28
**Analysis Scope**: SCR001_Login, SCR002_Todo, F001_Login

**Code Format**: All US codes MUST follow `US###_NameSlug` format (e.g., US001_Login, US002_ViewDashboard)

**US Types**:
- `ui` - User-facing stories (require Screen mapping)
- `system` - System stories: hook, event, observer, bg-job, trigger, etc. (no Screen mapping needed)

**Note**: Feature mapping is managed in FeatureList.md only. This document contains user stories without direct feature references. UI US require Screen mapping; system/bg-job US do not. `ui`-typed stories may map to `SCR###` or `SCR###/REG###`; non-`ui` types map to `SCR###` only (or omit).

## Interaction Inventory

> Complete this table BEFORE writing any US. One row per interactive element per screen.
> Source of truth for US count — every row maps to ≥1 US below (unless merge exception applies).

| Screen | Element | Type | Action | Endpoint |
|--------|---------|------|--------|---------|
| SCR001_Login | Trang đăng nhập (view) | navigation | Xem màn hình đăng nhập | GET /login |
| SCR001_Login | Locale switcher (VN ↔ EN) | secondary-action | Chuyển đổi ngôn ngữ | Server Action: setLocale |
| SCR001_Login | Nút "Sign in with Google" | primary-action | Bắt đầu OAuth flow | Supabase signInWithOAuth |
| SCR002_Todo | Trang todo (view sau đăng nhập) | navigation | Xem trang sau đăng nhập thành công | GET /todo |

## User Story Index

| Code | Title | Type | Priority | Screens |
|------|-------|------|----------|---------|
| US001_ViewLoginScreen | View Login Screen | ui | P1 | SCR001_Login |
| US002_SwitchLanguage | Switch Language | ui | P1 | SCR001_Login |
| US003_LoginWithGoogle | Login With Google | ui | P0 | SCR001_Login |
| US004_ViewTodoPending | View Todo Placeholder | ui | P2 | SCR002_Todo |
| US005_SessionRefresh | Session Refresh on Request | system | P0 | — |

---

## US001_ViewLoginScreen: View Login Screen

**Type**: ui
**Interaction**: navigation
**Priority**: P1
**Estimate**: 1

### User Story

As a visitor, I want to view the login screen so that I can understand my sign-in options.

### Acceptance Criteria

- [ ] Criterion 1: Màn hình hiển thị logo, keyvisual, tiêu đề và nút "Sign in with Google"
- [ ] Criterion 2: Footer hiển thị ở cuối trang
- [ ] Criterion 3: Nếu URL có `?error=oauth` → thông báo lỗi hiển thị inline
- [ ] Criterion 4: Ngôn ngữ hiện tại được phản chiếu trong locale switcher (VN hoặc EN)

### Technical Notes

- **Endpoint**: GET /login
- **Data Required**: Locale từ cookie `NEXT_LOCALE` (via `useLocale()`); `?error` query param
- **Dependencies**: next-intl translations (`messages/vi.json` hoặc `messages/en.json`)

### Screens

- SCR001_Login: Login

### Background Logic

- BL001_ProxySessionRefresh: proxy — nếu đã authed thì redirect trước khi render

### Test Scenarios

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Happy Path | Visitor chưa authed | GET /login | Hiển thị login screen với locale VN mặc định |
| With error | URL là `/login?error=oauth` | Page load | Thông báo lỗi hiển thị inline |
| Already authed | User đã có session | GET /login | Proxy redirect về /todo (không render login) |

---

## US002_SwitchLanguage: Switch Language

**Type**: ui
**Interaction**: secondary-action
**Priority**: P1
**Estimate**: 1

### User Story

As a visitor, I want to switch the page language between Vietnamese and English so that I can read the content in my preferred language.

### Acceptance Criteria

- [ ] Criterion 1: Click VN → nội dung chuyển sang Tiếng Việt
- [ ] Criterion 2: Click EN → nội dung chuyển sang English
- [ ] Criterion 3: Locale mới được lưu vào cookie (persist sau reload)
- [ ] Criterion 4: Trong khi đang chuyển, switcher hiển thị trạng thái busy
- [ ] Criterion 5: Chỉ chấp nhận `vi` hoặc `en` — giá trị khác bị từ chối server-side

### Technical Notes

- **Endpoint**: Server Action `setLocale` (`app/actions/set-locale.ts`)
- **Data Required**: BCP-47 locale string (`vi` | `en`); UI locale (`VN` | `EN`)
- **Dependencies**: `i18n/locale.ts` — `uiToBcp`, `bcpToUi`; `useTransition` (React)

### Screens

- SCR001_Login: Login

### Background Logic

- BL002_SetLocaleAction: Set Locale Server Action

### Test Scenarios

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Switch to EN | Locale hiện tại là VN | Click "EN" | Nội dung render bằng English, cookie `NEXT_LOCALE=en` |
| Switch to VN | Locale hiện tại là EN | Click "VN" | Nội dung render bằng Tiếng Việt, cookie `NEXT_LOCALE=vi` |
| Invalid locale | Server nhận locale ngoài allow-list | Server Action called | Error thrown, cookie không được set |
| Busy state | Đang switching | Trong khi transition | Switcher hiện trạng thái busy |

---

## US003_LoginWithGoogle: Login With Google

**Type**: ui
**Interaction**: primary-action
**Priority**: P0
**Estimate**: 2

### User Story

As a visitor, I want to sign in with my Google account so that I can access the protected areas of the application.

### Acceptance Criteria

- [ ] Criterion 1: Click nút → nút chuyển sang loading state, bị disable
- [ ] Criterion 2: Browser redirect đến Google consent screen
- [ ] Criterion 3: Sau consent thành công → redirect về `/todo`
- [ ] Criterion 4: Nếu OAuth thất bại → thông báo lỗi inline, nút trở lại bình thường
- [ ] Criterion 5: Nếu user hủy OAuth → thông báo lỗi inline (`?error=oauth`)
- [ ] Criterion 6: Bất kỳ Google account nào đều được chấp nhận (không giới hạn domain)

### Technical Notes

- **Endpoint**: `signInWithGoogle({ redirectTo: origin + /auth/callback })` → Supabase OAuth
- **Data Required**: `window.location.origin` (để build redirect URL)
- **Dependencies**: `lib/auth/sign-in-google.ts`, `app/auth/callback/route.ts` (code exchange), `proxy.ts` (session validation)

### Screens

- SCR001_Login: Login (nút click + error display)

### Background Logic

- BL004_SignInWithGoogle: Sign In With Google
- BL003_OAuthCallbackExchange: OAuth Callback Code Exchange
- BL001_ProxySessionRefresh: proxy — session cookie refresh sau callback

### Test Scenarios

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Happy Path | Visitor chưa authed | Click sign in → Google consent → allow | Redirect /todo, session cookie set |
| OAuth failure | Supabase error | signInWithOAuth returns error | Error message inline, nút re-enabled, loading=false |
| User cancelled | User dismiss Google consent | Callback nhận no code | Redirect /login?error=oauth, error message hiển thị |
| Callback error | exchangeCodeForSession fails | /auth/callback gọi Supabase | Redirect /login?error=oauth |

---

## US004_ViewTodoPending: View Todo Placeholder

**Type**: ui
**Interaction**: navigation
**Priority**: P2
**Estimate**: 1

### User Story

As an authenticated user, I want to see a confirmation screen after login so that I know my authentication was successful.

### Acceptance Criteria

- [ ] Criterion 1: Hiển thị thông báo "Đăng nhập thành công"
- [ ] Criterion 2: Hiển thị email của user đã đăng nhập
- [ ] Criterion 3: Hiển thị ghi chú "Trang /todo — đang phát triển"
- [ ] Criterion 4: Nếu không có session → redirect về `/login`

### Technical Notes

- **Endpoint**: GET /todo
- **Data Required**: `user.email` từ `supabase.auth.getUser()`
- **Dependencies**: `lib/supabase/server.ts`

### Screens

- SCR002_Todo: Todo (placeholder)

### Background Logic

- BL001_ProxySessionRefresh: proxy — guard trước khi render

### Test Scenarios

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Happy Path | User đã authed | GET /todo | Hiển thị "Đăng nhập thành công" + user.email |
| No session | Session không hợp lệ | GET /todo | Proxy redirect /login; defensive guard cũng redirect |

---

## US005_SessionRefresh: Session Refresh on Request

**Type**: system
**Interaction**: system-action
**Priority**: P0
**Estimate**: 1

### User Story

As the system, I want to refresh the Supabase session on every request so that authenticated users are not unexpectedly logged out.

### Acceptance Criteria

- [ ] Criterion 1: Mỗi request đến app (trừ static assets) đều trigger session refresh
- [ ] Criterion 2: Cookie mới được set trong response header
- [ ] Criterion 3: Session validation dùng `getUser()` (server-side), không phải `getSession()`
- [ ] Criterion 4: Redirect response cũng copy refreshed session cookies

### Technical Notes

- **Endpoint**: ALL matched paths qua `proxy.config.matcher`
- **Data Required**: Session cookie từ request
- **Dependencies**: `lib/supabase/proxy.ts` — `createProxyClient`

### Background Logic

- BL001_ProxySessionRefresh: Proxy Session Refresh & Route Guard

### Test Scenarios

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Normal request | User authed | GET /todo | Session refreshed, new Set-Cookie header |
| Redirect request | Authed user on /login | GET /login | Refreshed cookies copied to redirect response |
| Static asset | GET /_next/static/... | Any | proxy.config.matcher excludes — no proxy call |

---

## Screen → US Map

| Screen | US Codes |
|--------|---------|
| SCR001_Login | US001_ViewLoginScreen, US002_SwitchLanguage, US003_LoginWithGoogle |
| SCR002_Todo | US004_ViewTodoPending |

## Cross-Reference Validation

- [x] All US### codes are unique
- [x] All acceptance criteria are testable
- [x] All technical notes are complete
- [x] All US### codes are referenced in FeatureList.md
- [x] All `ui` US### mapped to SCR### or SCR###/REG### (parent SCR must exist in ScreenList; system US excluded)
- [x] All system US### have at least one BL### mapped (UI US excluded)
