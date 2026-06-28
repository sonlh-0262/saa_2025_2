# Permissions

**Project**: SAA 2025
**Generated**: 2026-06-28
**Analysis Scope**: proxy.ts, lib/auth/route-rules.ts, app/auth/callback/route.ts, app/actions/set-locale.ts

> **Curated, plain-language view.** This document is for PM, BA, and client audiences who
> need to understand access without reading raw codes. The raw PERM### matrix lives at
> [permissions-matrix.md](../generated/permissions-matrix.md). Derive this prose FROM that matrix.
> No PERM### codes and no matrix tables belong here.

## Authorization System Type

**System Type**: other (authentication-only; no RBAC defined)

Hệ thống hiện chỉ có một cơ chế kiểm soát: **xác thực (authentication)**. Không có phân cấp vai trò, không có RBAC, không có resource ownership. Ai đã đăng nhập thì có cùng mức truy cập.

| System Type | Description |
|-------------|-------------|
| `rbac` | Role-Based Access Control — roles (admin, user, manager) drive access |
| `abac` | Attribute-Based Access Control — policies on attributes (department, owner, status) |
| `acl` | Access Control List — explicit per-user permissions |
| `ownership` | Resource Ownership — owner_id / created_by / can_edit rules |
| `hybrid` | Mixed — roles combined with ownership checks |
| `other` | Custom permission logic |

**Identified Roles**:
- Chưa xác thực (unauthenticated visitor)
- Đã xác thực (authenticated user — bất kỳ Google account nào)

> Không có admin, manager, hay vai trò đặc biệt nào tại giai đoạn này.

## Curated View

- **Người dùng chưa đăng nhập** có thể xem màn hình đăng nhập (`/login`), và truy cập `/auth/callback` (nội bộ, dùng cho OAuth). Không thể truy cập các trang được bảo vệ — sẽ bị tự động chuyển hướng về `/login`.

- **Người dùng đã đăng nhập** có thể truy cập trang `/todo` và mọi trang được bảo vệ trong tương lai. Không thể quay lại `/login` một cách thủ công — proxy sẽ tự động chuyển hướng họ về `/todo`.

- **Tất cả tài khoản Google đều được phép đăng nhập** — không giới hạn theo domain email (ví dụ: không chỉ `@sun-asterisk.com`). Đây là quyết định đã được xác nhận rõ ràng trong quá trình thiết kế.

## Access Boundaries

Ranh giới truy cập hiện tại rất đơn giản — chỉ có hai trạng thái: có session hoặc không có session.

- **Chưa xác thực** → chỉ được phép vào `/login` và `/auth/callback`.
- **Đã xác thực** → được phép vào `/todo` và các route được bảo vệ trong tương lai; không thể vào `/login` (proxy redirect về `/todo`).

`proxy.ts` là cửa ngõ duy nhất kiểm soát ranh giới này, chạy trên mỗi request thông qua `proxy.config.matcher`.

**Source:** `proxy.ts`, `lib/auth/route-rules.ts`

## Special Conditions

- **Locale switching** (`/login` only): Bất kỳ người dùng nào (dù đã hay chưa đăng nhập) đều có thể chuyển ngôn ngữ — không yêu cầu xác thực. Server action `setLocale` chỉ validate locale value (allow-list `vi/en`), không kiểm tra auth.

- **Secure cookie**: Cookie `NEXT_LOCALE` được set với `secure: true` chỉ trong môi trường production (kiểm tra `process.env.NODE_ENV === "production"`). Trong development, `secure: false`.

- **Open-redirect protection**: Tham số `next` trong `/auth/callback` được validate — phải là relative path (bắt đầu bằng `/`, không bắt đầu bằng `//`). Giá trị không hợp lệ bị bỏ qua, mặc định redirect về `/todo`.

- **RBAC / vai trò**: Chưa được định nghĩa. Tất cả người dùng đã xác thực có cùng mức truy cập. Sẽ được thiết kế khi có yêu cầu cụ thể từ tính năng tương lai (TBD).

**Source:** `app/actions/set-locale.ts:16`, `app/auth/callback/route.ts:20-23`, `docs/system/permissions.md`
