---
status: draft
authored_by: takumi
created: 2026-06-28
lang: vi
---

# Kiến trúc hệ thống — SAA 2025

## Tổng quan

SAA 2025 là một ứng dụng web greenfield, được xây dựng trên nền Next.js 16 với App Router, React 19, TypeScript và Tailwind CSS v4. Đây là phiên bản đầu tiên của hệ thống — chưa có codebase tiền nhiệm. Tài liệu này mô tả kiến trúc *dự kiến* tại thời điểm thiết kế, trước khi code được viết.

---

## Technology Stack

| Layer | Technology | Ghi chú |
|---|---|---|
| Framework | Next.js 16 (App Router) | File-based routing, React Server Components |
| UI | React 19 + Tailwind CSS v4 | Client Components khi cần tương tác |
| Ngôn ngữ | TypeScript | Toàn bộ codebase |
| Auth & Data Store | Supabase | Auth hiện tại; data store cho các tính năng tương lai |
| Auth Pattern | @supabase/ssr | Cookie-based session, browser + server clients |
| i18n | next-intl (App Router mode) | Cookie `NEXT_LOCALE`; ngôn ngữ VN (mặc định) + EN |

---

## Phân lớp kiến trúc

Hệ thống được tổ chức thành ba lớp chính, phân tách rõ ràng về trách nhiệm:

### 1. Lớp Presentation (UI Components)

Các React component thuần túy, nhận props và render giao diện. Không chứa logic nghiệp vụ hay gọi trực tiếp Supabase client. Được chia thành:

- **Server Components** (mặc định trong App Router): render phía server, không có state.
- **Client Components** (`"use client"`): dùng khi cần event handlers, hooks, hoặc trạng thái tương tác người dùng.

### 2. Lớp Auth Integration (Supabase Clients)

Hai loại client Supabase, được khởi tạo theo ngữ cảnh thực thi:

- **Browser Client**: dùng trong Client Components; gọi `supabase.auth.signInWithOAuth(...)` để khởi động luồng OAuth.
- **Server Client**: dùng trong Server Components, Route Handlers, và Server Actions; đọc session cookie để xác minh trạng thái đăng nhập.

Cả hai client chỉ sử dụng `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY` — không có secret-level key trong codebase. Thông tin đăng nhập này được cấu hình trong `.env.local` (không commit vào repository).

### 3. Lớp Middleware (Session Refresh & Route Protection)

Next.js middleware (`middleware.ts` tại root) thực hiện hai nhiệm vụ trong mỗi request:

1. **Refresh session cookie**: gọi `supabase.auth.getUser()` để gia hạn session Supabase trước khi response trả về client.
2. **Route protection**: kiểm tra trạng thái xác thực và thực thi chính sách điều hướng (xem `permissions.md`).

---

## Luồng xác thực OAuth (Google via Supabase)

```
Người dùng nhấn "Đăng nhập với Google"
        |
        v
Browser Client
supabase.auth.signInWithOAuth({ provider: 'google' })
        |
        | (redirect đến Supabase Auth → Google OAuth consent)
        v
Google OAuth Consent Screen
        |
        | (authorization code)
        v
Supabase Auth Server
(đổi code → session tokens)
        |
        | (redirect về app với ?code=...)
        v
Next.js Route Handler: /auth/callback
(đổi code → session cookie via @supabase/ssr)
        |
        v
Middleware kiểm tra session hợp lệ
        |
        v
Redirect → /todo (trang đích sau đăng nhập)
```

Route `/auth/callback` là Route Handler nội bộ của ứng dụng, nhận authorization code từ Supabase và hoàn tất quá trình trao đổi để thiết lập session cookie.

---

## i18n

Ứng dụng hỗ trợ hai ngôn ngữ: **VN** (mặc định) và **EN**. Ngôn ngữ được lưu qua cookie `NEXT_LOCALE`. next-intl hoạt động theo App Router pattern — message files được tổ chức theo locale, middleware phân giải locale cho mỗi request.

---

## Tích hợp ngoài (External Integration)

Hiện tại, Supabase là **dịch vụ ngoài duy nhất** được tích hợp:

- **Mục đích hiện tại**: xác thực người dùng (Google OAuth).
- **Mục đích tương lai**: data store cho các tính năng tiếp theo (TBD (draft)).
- **Phạm vi cấu hình**: Supabase project URL + anon key (env vars). Google OAuth client được cấu hình trong Supabase dashboard — không cần thêm Google credentials vào repository này.

Các tích hợp ngoài khác: TBD (draft).

---

## Quyết định kiến trúc quan trọng

Lý do ("why") cho các lựa chọn kiến trúc này được ghi lại trong `docs/decisions/ADR-*.md` (chưa được viết ở giai đoạn draft). Tài liệu này chỉ mô tả thiết kế *dự kiến*, không giải thích lý do.

---

## Phần chưa xác định (TBD)

- Cấu trúc thư mục chi tiết của codebase.
- Chiến lược quản lý state ở phía client (nếu cần cho các tính năng tương lai).
- Tích hợp database trực tiếp qua Supabase (schema, tables) — ngoài phạm vi Login feature.
- Error monitoring / logging infrastructure: TBD (draft).
- CI/CD pipeline: TBD (draft).
