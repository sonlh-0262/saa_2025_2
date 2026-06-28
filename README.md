# SAA 2025

Ứng dụng web nội bộ Sun Asterisk. Hiện tại đã triển khai tính năng **Đăng nhập bằng Google** (F001).

Stack: Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Supabase Auth · next-intl

---

## Bắt đầu nhanh

### 1. Cài dependencies

```bash
npm install
```

### 2. Cấu hình biến môi trường

```bash
cp .env.example .env.local
```

Điền giá trị vào `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
```

Lấy hai giá trị này từ Supabase dashboard → Settings → API.

Ngoài ra, trong Supabase dashboard cần thêm callback URL vào **Authentication → URL Configuration → Redirect URLs**:

```
http://localhost:3000/auth/callback      # local
https://your-domain.com/auth/callback    # production
```

Google OAuth client ID/secret được cấu hình trong **Supabase dashboard → Authentication → Providers → Google** — không lưu trong repo.

### 3. Chạy development server

```bash
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

---

## Scripts

| Script | Mô tả |
|--------|-------|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Chạy production build |
| `npm run lint` | ESLint |
| `npm test` | Vitest (watch mode) |
| `npm run test:run` | Vitest (single run) |
| `npm run test:coverage` | Coverage report |

---

## Cấu trúc thư mục

```
app/
  (auth)/login/          # Màn hình đăng nhập (F001)
    components/          # LoginHero, LoginHeader, LoginFooter, LoginKeyvisual
  auth/callback/         # OAuth callback route handler
  actions/set-locale.ts  # Server Action chuyển ngôn ngữ
  todo/                  # Placeholder sau khi đăng nhập (protected)
  layout.tsx             # Root layout (next-intl provider)
  page.tsx               # Root redirect (/ → /login hoặc /todo)

lib/
  supabase/
    client.ts            # Supabase client cho Browser/Client Components
    server.ts            # Supabase client cho Server Components / Route Handlers
    proxy.ts             # Supabase client cho proxy.ts (session refresh)
    env.ts               # Đọc biến môi trường bắt buộc
  auth/
    sign-in-google.ts    # Kích hoạt luồng Google OAuth
    sign-out.ts          # Server Action đăng xuất
    route-rules.ts       # PUBLIC_PATHS / PROTECTED_PREFIXES

i18n/
  locale.ts              # BCP-47 ↔ UI locale mapping (vi/en ↔ VN/EN)
  request.ts             # next-intl getRequestConfig (đọc NEXT_LOCALE cookie)

messages/
  vi.json                # Chuỗi tiếng Việt
  en.json                # Chuỗi tiếng Anh

proxy.ts                 # Next.js 16 proxy (session refresh + route guard)
next.config.ts           # next-intl plugin
```

---

## Luồng xác thực

```
Người dùng → /login → click "Sign in with Google"
  → Supabase → Google consent
  → /auth/callback?code=... → exchangeCodeForSession
  → /todo (đăng nhập thành công)
```

`proxy.ts` chạy trên mọi request: tự động làm mới session và bảo vệ route (unauthenticated → `/login`; authenticated on `/login` → `/todo`).

---

## Tài liệu

- [docs/system/overview.md](docs/system/overview.md) — Tổng quan kiến trúc và quyết định thiết kế
- [docs/system/architecture.md](docs/system/architecture.md) — Sơ đồ kiến trúc, tech stack, data flow
- [docs/system/permissions.md](docs/system/permissions.md) — Phân quyền truy cập
- [docs/generated/route-list.md](docs/generated/route-list.md) — Danh sách routes
- [docs/generated/behavior-logic.md](docs/generated/behavior-logic.md) — Logic nghiệp vụ
- [docs/codebase-summary.md](docs/codebase-summary.md) — Tóm tắt codebase cho developer mới
