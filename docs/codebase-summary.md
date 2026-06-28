# Tóm tắt Codebase

**Project**: SAA 2025
**Cập nhật**: 2026-06-28
**Ngôn ngữ chính**: TypeScript / Vietnamese docs

Tài liệu này mô tả nhanh từng module/file quan trọng — dành cho developer mới onboard hoặc khi cần định hướng trong codebase.

---

## Điểm vào (Entry Points)

| File | Vai trò |
|------|---------|
| `proxy.ts` | **Next.js 16 proxy** (tương đương middleware.ts). Chạy trước mọi request, làm hai việc: (1) refresh Supabase session cookie, (2) bảo vệ route. Unauthenticated → redirect `/login`; authenticated trên `/login` → redirect `/todo`. |
| `app/layout.tsx` | Root layout, bọc `NextIntlClientProvider` để cung cấp i18n cho toàn app. |
| `app/page.tsx` | Route `/` — đọc session, redirect ngay về `/todo` (đã đăng nhập) hoặc `/login` (chưa). |
| `next.config.ts` | Cấu hình Next.js 16, load plugin `next-intl` trỏ đến `i18n/request.ts`. |

---

## Supabase (`lib/supabase/`)

Ba factory function, mỗi cái dùng cho một context khác nhau — **không hoán đổi được**:

| File | Export | Dùng ở đâu |
|------|--------|-----------|
| `client.ts` | `createClient()` (sync) | Client Components (browser) |
| `server.ts` | `createClient()` (async) | Server Components, Route Handlers, Server Actions |
| `proxy.ts` | `createProxyClient(request)` | `proxy.ts` (root) — session refresh tại edge |
| `env.ts` | `getEnvVar(name)` | Dùng trong 3 file trên — đọc `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY`, throw nếu thiếu |

`server.ts` dùng `await cookies()` (Next.js 16 async API). `setAll` bên trong có `try/catch` vì Server Components không thể set cookie trong render — đây là hành vi dự kiến, không phải bug.

---

## Auth (`lib/auth/`)

| File | Export | Mô tả |
|------|--------|-------|
| `sign-in-google.ts` | `signInWithGoogle({ redirectTo })` | Gọi `supabase.auth.signInWithOAuth`, dùng browser client. Trả về `{ error }` nếu thất bại. |
| `sign-out.ts` | `signOut()` | Server Action. Gọi `supabase.auth.signOut()`, luôn redirect `/login` sau đó (kể cả khi có lỗi). |
| `route-rules.ts` | `PUBLIC_PATHS`, `PROTECTED_PREFIXES`, `isProtectedPath()`, `isPublicPath()` | Danh sách route public/protected. Thêm route mới bảo vệ ở đây. |

---

## i18n (`i18n/`, `messages/`, `app/actions/set-locale.ts`)

Hệ thống i18n dùng `next-intl` với locale lưu trong **cookie `NEXT_LOCALE`** (không dùng URL prefix).

| File | Vai trò |
|------|---------|
| `i18n/locale.ts` | Mapping BCP-47 (`vi`/`en`) ↔ UI label (`VN`/`EN`). `isSupportedLocale()` là allow-list. |
| `i18n/request.ts` | `getRequestConfig` của next-intl — đọc cookie `NEXT_LOCALE` mỗi server request, fallback về `vi`. |
| `app/actions/set-locale.ts` | Server Action `setLocale(bcp)` — validate qua `isSupportedLocale()`, set cookie 1 năm, gọi `revalidatePath("/login")`. |
| `messages/vi.json` | Chuỗi tiếng Việt |
| `messages/en.json` | Chuỗi tiếng Anh |

Thêm chuỗi mới: thêm vào cả `vi.json` và `en.json` với cùng key. Thêm ngôn ngữ mới: cập nhật `SUPPORTED_LOCALES` trong `i18n/locale.ts` + `UI_TO_BCP`/`BCP_TO_UI` map + thêm file `messages/<locale>.json`.

---

## Login Screen (`app/(auth)/login/`)

| File | Vai trò |
|------|---------|
| `page.tsx` (`LoginPage`) | Controller — Client Component. Wires OAuth và i18n vào các presentational components. |
| `components/login-hero.tsx` | Khu vực chính: tiêu đề, nút "Sign in with Google", hiển thị lỗi inline. |
| `components/login-header.tsx` | Header: locale switcher VN/EN, trạng thái `busy` khi đang chuyển ngôn ngữ. |
| `components/login-footer.tsx` | Footer cố định ở dưới màn hình. |
| `components/login-keyvisual.tsx` | Background visual (z-0 đến z-1). |

---

## OAuth Callback (`app/auth/callback/route.ts`)

Route Handler `GET /auth/callback`. Nhận `?code=` từ Supabase sau Google consent, gọi `exchangeCodeForSession(code)`. Có open-redirect guard: tham số `next` phải là relative path (`/...`, không phải `//...`).

- Thành công → redirect đến `safeNext` (mặc định `/todo`)
- Thất bại / không có code / exception → redirect `/login?error=oauth`

---

## Biến môi trường bắt buộc

| Biến | Mô tả |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Anon key (public, an toàn để expose) |

Xem `.env.example` để biết hướng dẫn setup. `getEnvVar()` throw lỗi rõ ràng nếu biến còn trống.

---

## Thêm route mới (checklist)

1. Tạo page trong `app/`.
2. Nếu cần bảo vệ: thêm prefix vào `PROTECTED_PREFIXES` trong `lib/auth/route-rules.ts`.
3. Nếu public: thêm vào `PUBLIC_PATHS` (tùy chọn — mọi path không có trong `PROTECTED_PREFIXES` đều tự động pass through).
4. Dùng `lib/supabase/server.ts` trong Server Components/Route Handlers để lấy session.
