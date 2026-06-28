<!-- Output path: docs/generated/entities.md -->

# Entities

**Project**: SAA 2025
**Generated**: 2026-06-28

## No Local Data Models

> **No data** — Ứng dụng SAA 2025 (tính đến tính năng F001 — Login) **không có schema database, ORM, hay entity nào do ứng dụng sở hữu**.
>
> Toàn bộ xác thực được ủy quyền cho Supabase Auth. Đối tượng `User` và `Session` mà ứng dụng sử dụng là **external types** từ `@supabase/supabase-js` — ứng dụng chỉ đọc, không ghi schema.
>
> - `supabase.auth.getUser()` → trả về `{ data: { user: User | null } }` (Supabase type)
> - `supabase.auth.exchangeCodeForSession(code)` → tạo session cookie (Supabase-managed)
> - `supabase.auth.signOut()` → xóa session cookie
>
> Không có migration file, không có ORM model, không có Prisma schema, không có bảng nào trong codebase này.

## Entity Relationship Diagram

```
N/A — no application-owned entities.
Supabase auth.users (external) is the authoritative user store.
```

## Entities

Không có entity nào do ứng dụng sở hữu. Các external types liên quan:

### EXTERNAL: Supabase User (read-only reference)

**Nguồn**: `@supabase/supabase-js` — không thuộc codebase này.

Các field mà ứng dụng sử dụng (read-only):

| Field | Sử dụng tại |
|-------|------------|
| `user.id` | (chưa dùng trong F001) |
| `user.email` | Hiển thị trên `/todo` placeholder (`app/todo/page.tsx:43`) |

**Discriminator Fields**: None — không có enum/discriminator trên external type.

---

### EXTERNAL: Supabase Session (read-only reference)

**Nguồn**: `@supabase/supabase-js`, quản lý bởi `@supabase/ssr` qua cookie.

| Cơ chế | Mô tả |
|--------|-------|
| Tạo session | `/auth/callback` — `exchangeCodeForSession(code)` |
| Refresh session | `proxy.ts` — `createProxyClient` gọi `getUser()` trên mỗi request |
| Xóa session | `lib/auth/sign-out.ts` — `supabase.auth.signOut()` |

**Discriminator Fields**: None.

---

## Validation Rules

Không có validation rule trên data model ứng dụng.

Validation duy nhất hiện có:
- **Locale allow-list** (`app/actions/set-locale.ts:15`): `isSupportedLocale(locale)` — từ chối giá trị ngoài `["vi", "en"]`
- **Open-redirect guard** (`app/auth/callback/route.ts:21-23`): `next` param phải bắt đầu bằng `/` và không phải `//`

Cả hai đều là input validation trên server action / route handler, không phải entity validation.

---

## Summary

- **Total Entities**: 0 (application-owned)
- **Total Relationships**: 0
- **External dependencies**: Supabase `auth.users` + `auth.sessions` (external, read-only)
