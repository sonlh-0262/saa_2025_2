---
status: implemented
authored_by: takumi
fcode: F001
created: 2026-06-28
lang: vi
---

# SCR-login — Screen Spec

**Screen**: SCR-login: Login
**Type**: atomic
**Route**: /login
**Generated**: 2026-06-28

## Purpose

Màn hình xác thực duy nhất của SAA 2025 — nhân viên Sun* chưa đăng nhập đến đây để khởi tạo phiên làm việc bằng tài khoản Google của mình.

## Screen Layout

Màn hình chia thành ba vùng theo chiều dọc: header cố định ở trên cùng chứa logo thương hiệu và bộ chọn ngôn ngữ; phần nội dung chính (chiếm phần lớn viewport) với hero key-visual bên trái/nền và khối giới thiệu + nút đăng nhập ở trung tâm; footer cố định ở đáy trang chứa thông tin bản quyền. Không có sidebar hay navigation phụ.

### Layout Sketch

```
┌─────────────────────────────────────────────────────┐
│  R1: Header (fixed-top, static)                     │
│  [Logo SAA 2025]                  [VN ▾]            │
├─────────────────────────────────────────────────────┤
│  R2: Main Content (scrollable center)               │
│                                                     │
│     [Hero key-visual — abstract colorful waves]     │
│                                                     │
│     ┌─────────────────────────────────────┐         │
│     │  ROOT FURTHER                       │         │
│     │  Bắt đầu hành trình của bạn cùng   │         │
│     │  SAA 2025.                          │         │
│     │  Đăng nhập để khám phá!            │         │
│     │                                     │         │
│     │  [G  LOGIN With Google]             │         │
│     │  - - - - - - - - - - - - - - - -   │         │
│     │  [Inline error — if any]            │         │
│     └─────────────────────────────────────┘         │
│                                                     │
├─────────────────────────────────────────────────────┤
│  R3: Footer (fixed-bottom, static)                  │
│  Bản quyền thuộc về Sun* © 2025                     │
└─────────────────────────────────────────────────────┘
```

### Layout Regions

| Region ID | Name | Position | Scrollable | Key Components | Responsive Behavior |
|-----------|------|----------|------------|----------------|---------------------|
| R1 | Header | fixed-top | no | Logo (static image), LanguageSelector (dropdown) | always visible; logo top-left, selector top-right |
| R2 | Main Content | static | yes | HeroVisual (background/decorative), IntroBlock (title + subtitle + tagline), LoginButton (Google OAuth trigger), InlineErrorMessage (conditional) | centered; max-width container; fluid on small viewports |
| R3 | Footer | fixed-bottom | no | CopyrightText (static text) | always visible; centered text |

## User Flow

### Happy Path

1. Người dùng tải trang `/login` — R1 Header, R2 Main Content và R3 Footer hiển thị đầy đủ.
2. (Tuỳ chọn) Người dùng nhấp bộ chọn ngôn ngữ ở R1 — dropdown xuất hiện với hai tùy chọn VN và EN.
3. (Tuỳ chọn) Người dùng chọn ngôn ngữ — giao diện cập nhật ngôn ngữ, dropdown đóng lại.
4. Người dùng nhấp nút "LOGIN With Google" ở R2 — nút chuyển sang trạng thái disabled với loading indicator.
5. Trình duyệt điều hướng đến Google OAuth consent screen (redirect hoặc popup tùy cấu hình Supabase).
6. Người dùng xác nhận tài khoản Google — Supabase xử lý callback, session được thiết lập.
7. Ứng dụng chuyển hướng người dùng đến `/todo`.

### Branches

| Decision point | Condition | Outcome on this screen | Source |
|----------------|-----------|------------------------|--------|
| Bước 4 — nhấp Login | OAuth thất bại hoặc bị hủy | Nút re-enabled; thông báo lỗi inline hiển thị dưới nút trong R2 | TBD (draft) |
| Tải trang | Người dùng đã có session hợp lệ | Không render màn hình Login — middleware chuyển hướng ngay đến `/todo` | TBD (draft) |
| Bước 2 — dropdown ngôn ngữ | Đã chọn ngôn ngữ khác | Trang reload với locale mới; UI hiển thị ngôn ngữ đã chọn | TBD (draft) |

## UI States

| State | Trigger | Visual Behavior | User Action Available | Source |
|-------|---------|----------------|-----------------------|--------|
| idle | Trang tải xong, chưa có tương tác | Tất cả vùng hiển thị đầy đủ; nút Login màu vàng nhạt, enabled | Nhấp Login, chuyển ngôn ngữ | TBD (draft) |
| loading | Người dùng nhấp nút Login | Nút disabled, loading indicator hiện trên/trong nút; phần còn lại không thay đổi | Không có — nút bị disabled | TBD (draft) |
| error | OAuth thất bại hoặc hủy | Nút re-enabled; thông báo lỗi inline xuất hiện dưới nút trong R2 | Thử lại (nhấp Login lại), chuyển ngôn ngữ | TBD (draft) |
| success | OAuth thành công, session thiết lập | Chuyển hướng ra khỏi trang — màn hình không còn hiển thị | Không có | TBD (draft) |
| lang-dropdown-open | Người dùng nhấp bộ chọn ngôn ngữ | Dropdown hiện với VN và EN; phần còn lại mờ nhẹ hoặc giữ nguyên | Chọn ngôn ngữ, click ngoài để đóng | TBD (draft) |

## Validation & Error Feedback

### A) Client-side

N/A — không có form input nào; màn hình Login không có trường nhập liệu (toàn bộ xác thực do Google OAuth xử lý).

### B) Server-side

#### Khởi tạo Google OAuth
- **Endpoint:** `supabase.auth.signInWithOAuth` (client-side SDK call → Supabase Auth API)
- **Request:** `{ provider: 'google', options: { redirectTo: '<origin>/auth/callback' } }`
- **Success:** Redirect đến Google consent screen → callback → session cookie → redirect `/todo`
- **Errors:** Supabase error object → hiển thị "Đăng nhập không thành công. Vui lòng thử lại." inline dưới nút
- **Trigger:** Nhấp nút "LOGIN With Google"
- **Source:** TBD (draft)

## Accessibility

| Aspect | Status | Notes |
|--------|--------|-------|
| ARIA roles/labels | partial | Logo nên có `alt` text; nút Login nên có `aria-label` rõ ràng; bộ chọn ngôn ngữ nên có `aria-expanded` và `aria-haspopup` |
| Keyboard navigation | unknown | Cần xác nhận tab order: Header → LanguageSelector → LoginButton → Footer; dropdown ngôn ngữ cần keyboard support (Enter/Space/Escape) |
| Focus management | unknown | Khi dropdown ngôn ngữ đóng, focus nên trả về bộ chọn ngôn ngữ |
| Screen reader compatibility | unknown | Hero decorative image nên có `aria-hidden="true"`; thông báo lỗi inline nên dùng `role="alert"` để thông báo tự động |
