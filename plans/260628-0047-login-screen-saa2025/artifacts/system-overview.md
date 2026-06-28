**Project**: SAA 2025
**Generated**: 2026-06-28
**Architecture Type**: Layered Web Application (Next.js App Router, 3-tier: Presentation / Auth Integration / Proxy Middleware)

## Executive Summary

SAA 2025 là ứng dụng web đăng nhập bằng Google OAuth, được xây dựng trên Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4. Supabase Auth (`@supabase/ssr`) xử lý toàn bộ luồng OAuth — ứng dụng không lưu trữ credential. Session duy trì qua cookie, được làm mới tự động bởi `proxy.ts` trên mỗi request. Hỗ trợ i18n hai ngôn ngữ (VN/EN) qua cookie `NEXT_LOCALE` và thư viện next-intl.

Tính năng duy nhất đã triển khai: **F001 — Login** (đăng nhập Google, chuyển đổi ngôn ngữ). Trang `/todo` là placeholder được bảo vệ, chưa có tính năng thực sự.

For architecture diagrams and tech stack details, see [architecture.md](architecture.md).

## Key Design Decisions

### Decision 1: Supabase Auth làm nhà cung cấp xác thực duy nhất

**Context**: Ứng dụng cần Google OAuth mà không muốn quản lý secret OAuth trực tiếp trong codebase.

**Decision**: Sử dụng Supabase Auth + `@supabase/ssr` — toàn bộ credential Google OAuth được cấu hình trong Supabase dashboard, không commit vào repository.

**Rationale**: Giảm bề mặt tấn công, tách trách nhiệm xác thực ra khỏi ứng dụng. Chỉ cần `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY` (anon-level keys) trong `.env.local`.

**Source:** `lib/supabase/env.ts`, `lib/auth/sign-in-google.ts`

### Decision 2: `proxy.ts` thay thế `middleware.ts` (Next.js 16)

**Context**: Next.js 16 thay đổi API middleware — `middleware.ts` truyền thống không còn là điểm duy nhất để can thiệp request.

**Decision**: Toàn bộ logic refresh session và bảo vệ route được đặt trong `proxy.ts` (export `proxy` + `config.matcher`).

**Rationale**: Tuân thủ breaking change của Next.js 16; đảm bảo cookie Supabase được cập nhật trước khi response trả về client, tránh session drift.

**Source:** `proxy.ts`

### Decision 3: Cookie-based i18n không có URL segment

**Context**: Nhiều codebase next-intl dùng URL prefix (`/vi/...`, `/en/...`) nhưng design yêu cầu URL sạch (`/login` cho cả hai ngôn ngữ).

**Decision**: Locale lưu trong cookie `NEXT_LOCALE` (1 năm), next-intl đọc cookie trên mỗi server request qua `i18n/request.ts`.

**Rationale**: URL không thay đổi khi chuyển ngôn ngữ — dễ bookmark, không cần rewrite rule cho proxy.

**Source:** `i18n/request.ts`, `app/actions/set-locale.ts`

## Security Overview

- **Authentication**: Google OAuth qua Supabase Auth — không có username/password trong ứng dụng
- **Authorization**: Route-based only; proxy kiểm tra `supabase.auth.getUser()` (server-side token validation) trước khi cho qua
- **Data Encryption**: Session token do Supabase quản lý; cookie `NEXT_LOCALE` không nhạy cảm; cookie Supabase được set `secure` trong production
- **API Security**: Open-redirect guard trên `/auth/callback` — `next` param phải bắt đầu bằng `/` và không phải `//`; locale allow-list trong `setLocale` server action ngăn cookie injection tùy ý

## Scalability

- **Current Capacity**: Stateless — mỗi request tự refresh session qua Supabase; không có server-side state
- **Scaling Strategy**: Horizontal scaling qua CDN/edge (Next.js); Supabase tự scale phía auth
- **Performance Targets**: Chưa xác định (TBD) — ứng dụng hiện tại chỉ là Login screen, chưa có SLA
