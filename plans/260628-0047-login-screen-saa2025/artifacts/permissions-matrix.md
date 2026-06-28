# Permissions Matrix

**Project**: SAA 2025
**Generated**: 2026-06-28
**Analysis Scope**: proxy.ts, lib/auth/route-rules.ts, app/auth/callback/route.ts, app/actions/set-locale.ts, i18n/locale.ts

> **Raw PERM### matrix.** Machine-generated inventory of every permission item with full
> per-permission detail. The plain-language curated view lives at
> [permissions.md](../system/permissions.md). Write THIS file FIRST, then derive the curated
> view from it.

**Code Format**: All codes MUST follow `PERM###_NameSlug` format (e.g., PERM001_ViewReports, PERM002_EditUsers)

## Permissions Index

| Code | Name | Type | Enforced At |
|------|------|------|-------------|
| PERM001_ProtectedRouteGuard | Protected Route Guard | route-guard | proxy.ts (mỗi request) |
| PERM002_AuthedLoginRedirect | Authenticated User Login Redirect | route-guard | proxy.ts (mỗi request) |
| PERM003_LocaleAllowList | Locale Allow-List Gate | env-gate | app/actions/set-locale.ts (server action) |
| PERM004_CallbackOpenRedirectGuard | OAuth Callback Open-Redirect Guard | route-guard | app/auth/callback/route.ts |

---

## PERM001_ProtectedRouteGuard: Protected Route Guard

**Type**: route-guard
**Enforced At**: `proxy.ts` — chạy trước khi request đến route handler

### Description

Ngăn người dùng chưa xác thực truy cập các protected routes. Hiện tại `PROTECTED_PREFIXES = ["/todo"]`. Sử dụng `supabase.auth.getUser()` (server-side token validation) — không dùng `getSession()` để tránh stale token.

### Related Routes

- (GET) `/todo`
- (GET) Bất kỳ path nào bắt đầu bằng `/todo`

### Related Screens

- SCR002_Todo

### Permission Rules

| Role | Allow | Conditions |
|------|-------|------------|
| Authenticated user | ✓ | `getUser()` trả về user hợp lệ |
| Unauthenticated visitor | ✗ | `getUser()` trả về null → redirect `/login` |

### Related Modules

- `lib/auth/route-rules.ts` — `isProtectedPath`, `PROTECTED_PREFIXES`
- `lib/supabase/proxy.ts` — `createProxyClient`

**Source:** `proxy.ts:41-48`

---

## PERM002_AuthedLoginRedirect: Authenticated User Login Redirect

**Type**: route-guard
**Enforced At**: `proxy.ts` — chạy trước khi request đến `/login`

### Description

Ngăn người dùng đã xác thực truy cập màn hình đăng nhập. Nếu user có session hợp lệ và đang vào `/login` → tự động redirect về `/todo`. Đảm bảo người dùng đã đăng nhập không thể "đăng nhập lại" từ URL trực tiếp.

### Related Routes

- (GET) `/login`

### Permission Rules

| Role | Allow | Conditions |
|------|-------|------------|
| Authenticated user | ✗ | → redirect `/todo` |
| Unauthenticated visitor | ✓ | pass through to login screen |

### Related Modules

- `lib/supabase/proxy.ts` — `createProxyClient`

**Source:** `proxy.ts:30-38`

---

## PERM003_LocaleAllowList: Locale Allow-List Gate

**Type**: env-gate
**Enforced At**: `app/actions/set-locale.ts` — server action (request time)
**source:** `app/actions/set-locale.ts:15-18`

### Description

Validate locale value trước khi set cookie. Chỉ chấp nhận `"vi"` và `"en"` (SUPPORTED_LOCALES). Bất kỳ giá trị nào khác → `throw new Error("Unsupported locale: ...")`. Ngăn arbitrary cookie injection.

### Related Routes

- (POST/Server Action) `/login` (revalidatePath)

### Permission Rules

| Role | Allow | Conditions |
|------|-------|------------|
| Any user | ✓ | locale ∈ `["vi", "en"]` |
| Any user | ✗ | locale ∉ supported list → Error thrown |

### Related Modules

- `i18n/locale.ts` — `isSupportedLocale`, `SUPPORTED_LOCALES`

---

## PERM004_CallbackOpenRedirectGuard: OAuth Callback Open-Redirect Guard

**Type**: route-guard
**Enforced At**: `app/auth/callback/route.ts` — GET route handler
**source:** `app/auth/callback/route.ts:20-23`

### Description

Validate `next` query parameter trên `/auth/callback` để ngăn open-redirect attack. Điều kiện hợp lệ: bắt đầu bằng `/` VÀ không bắt đầu bằng `//`. Giá trị không hợp lệ bị bỏ qua, mặc định redirect về `/todo`.

### Related Routes

- (GET) `/auth/callback`

### Permission Rules

| Role | Allow | Conditions |
|------|-------|------------|
| Any | ✓ (`safeNext`) | `next` là relative path hợp lệ |
| Any | ✓ (`/todo` default) | `next` không hợp lệ → fallback `/todo` |

---

## Summary

- **Total Permission Items**: 4
- **By Type**: route-guard: 3, screen-permission: 0, action-permission: 0, data-permission: 0, role-based: 0, resource-ownership: 0, field-permission: 0, api-scope: 0, feature-flag: 0, experiment: 0, env-gate: 1, locale-gate: 0

**RBAC / PERM### role-based**: TBD — không có role-based permissions tại giai đoạn này. Tất cả `authenticated` user có cùng mức truy cập.

---

## Cross-Reference Validation

- [x] All PERM### codes are unique
- [ ] All PERM### codes are referenced in FeatureList.md (verified in Step 8)
- [x] All related route references are valid (RT### in RouteList)
- [x] All related screen references are valid (SCR### or SCR###/REG### in ScreenList)
- [x] All related module references are valid
- [x] No orphaned permission references

---

## Client-Side Gate Types

### locale-gate

Không có `locale-gate` PERM được phát hiện. Ngôn ngữ ảnh hưởng đến nội dung hiển thị (text) nhưng không gate feature hay UI element nào. Không có conditional rendering dựa trên locale.

### feature-flag

Không có feature-flag được phát hiện trong codebase.

### experiment

Không có A/B experiment được phát hiện.

### env-gate

`PERM003_LocaleAllowList` là env-gate duy nhất — kiểm tra tại runtime (server action), không phải compile time. Tuy nhiên đây là security validation (allow-list), không phải feature gate.

Cookie `secure` flag là env-gate nhỏ trên `set-locale` (`process.env.NODE_ENV === "production"`) nhưng không đủ điều kiện thành PERM### riêng — đây là security hardening, không phải access control.

**Source:** `app/actions/set-locale.ts:27`
