# Screen List

**Project**: SAA 2025
**Generated**: 2026-06-28
**Analysis Scope**: app/(auth)/login/page.tsx, app/todo/page.tsx

**Code Format**: All codes MUST follow `SCR###_NameSlug` format (e.g., SCR001_LoginForm, SCR002_Dashboard) | `SCR###/REG###` for region-scoped references within a composite screen

**Note**: Feature mapping is managed in FeatureList.md only. UserStory mapping is done in UserStories.md (not in this document).

**Region Guidance**: Declare a Region only when it has ≥1 independence signal: distinct API endpoint (read or write), independent loading state, independent scroll container, independent auth / permission gate, distinct business workflow, distinct mutation surface / API cluster (distinct write endpoints or POST/PUT/DELETE namespace — even if the initial GET payload is shared), or distinct validation / action path. Shared initial payload does NOT disqualify a REG — if regions diverge on mutations, validation, or business workflow, they remain separate. Visual separation alone is NOT sufficient (trap 1).

**Region Cross-ref**: Region codes are per-screen; REG001 under SCR001 is distinct from REG001 under SCR002.

**REG Numbering**: Assign REG001, REG002, ... in top-to-bottom visual order as rendered at the screen's default viewport (desktop default if responsive). Ties broken by left-to-right reading order. Researcher documents source file:line for each REG to allow reviewer verification.

## Screen Index

| Code | Name | Type | Components | Data Displayed |
|------|------|------|------------|----------------|
| SCR001_Login | Login | atomic | 5 | 1 (locale from cookie) |
| SCR002_Todo | Todo (placeholder) | atomic | 0 (inline JSX) | 1 (user.email) |

---

## SCR001_Login: Login

**Type**: atomic

### Description

Màn hình đăng nhập SAA 2025. Hiển thị logo, tiêu đề, nút "Sign in with Google", và footer. Hỗ trợ chuyển đổi ngôn ngữ VN/EN. Khi nhấn nút đăng nhập, bắt đầu luồng Google OAuth qua Supabase. Trạng thái loading hiển thị trên nút trong khi chờ redirect. Lỗi OAuth được hiển thị inline nếu `?error=oauth` có trong URL.

**Source:** `app/(auth)/login/page.tsx`

### Components

| Component | Type | Purpose |
|-----------|------|---------|
| `LoginKeyvisual` | Client Component | Background visual layer (z-0 to z-1) |
| `LoginHeader` | Client Component | Header với locale switcher (VN/EN) và trạng thái busy |
| `LoginHero` | Client Component | Khu vực chính: tiêu đề, nút đăng nhập, hiển thị lỗi |
| `LoginFooter` | Client Component | Footer cố định ở dưới cùng |
| `LoginPage` (controller) | Client Component | Wires OAuth + locale logic vào các presentational components |

**Source:** `app/(auth)/login/components/`

### Data Displayed

- Locale hiện tại (đọc từ cookie `NEXT_LOCALE` qua `useLocale()`)
- Thông báo lỗi OAuth (từ `?error=oauth` query param)

### Routes/URLs

- `/login`

### Related Screens

- SCR002_Todo: Redirect đến sau khi đăng nhập thành công

### Regions (composite screens only; omit for atomic)

Không áp dụng — SCR001_Login là atomic screen (một endpoint duy nhất, một luồng nghiệp vụ duy nhất).

---

## SCR002_Todo: Todo (placeholder)

**Type**: atomic

### Description

Trang `/todo` là placeholder được bảo vệ bằng xác thực. Hiển thị thông báo "Đăng nhập thành công", email người dùng, và ghi chú "đang phát triển". Không có tính năng thực sự. Proxy đã guard route này — `TodoPage` thêm một defensive null-check cho trường hợp proxy bị bypass.

**Source:** `app/todo/page.tsx`

### Components

| Component | Type | Purpose |
|-----------|------|---------|
| Inline JSX (`<main>`) | Server Component | Hiển thị thông báo thành công + user email |

### Data Displayed

- `user.email` (từ `supabase.auth.getUser()`)

### Routes/URLs

- `/todo`

### Related Screens

- SCR001_Login: Redirect về nếu chưa authed (defensive guard)

---

## Summary

- **Total Screens**: 2

---

## Cross-Reference Validation

- [x] All SCR### codes are unique
- [x] All SCR### codes are referenced in ScreenFlow.md
- [x] All related screen references are valid
- [x] All route URLs are properly formatted
- [x] All SCR### codes are referenced in FeatureList.md
- [x] No orphaned screen references
