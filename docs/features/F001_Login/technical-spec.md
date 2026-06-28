---
status: implemented
authored_by: takumi
fcode: F001
created: 2026-06-27
lang: vi
---

# F000_Login

**Priority**: P0
**Type**: ui
**Generated**: 2026-06-28

## Overview

Tính năng Login cho phép người dùng xác thực vào ứng dụng SAA 2025 thông qua tài khoản Google, sử dụng Supabase Auth với giao thức OAuth 2.0. Màn hình hiển thị giao diện thương hiệu Sun* Annual Awards 2025 với bộ chọn ngôn ngữ VN/EN (next-intl), nút đăng nhập Google, và bảo vệ route qua middleware Next.js. Người dùng chưa xác thực bị chặn tại `/login`; người dùng đã xác thực được điều hướng tự động đến `/todo`.

## Polymorphic Behavior

N/A — no discriminator fields in Key Entities.

## Cross-Cutting Logic

### Requirements

| Code | Description | Endpoint/Handler | Verifiable |
|------|-------------|------------------|------------|
| FR-001 | Người dùng chưa xác thực chỉ được truy cập `/login`; truy cập bất kỳ route được bảo vệ nào đều bị chuyển hướng về `/login` | middleware Next.js | yes |
| FR-002 | Người dùng đã xác thực truy cập `/login` được chuyển hướng tự động đến `/todo` | middleware Next.js | yes |
| FR-003 | Bộ chọn ngôn ngữ lưu lựa chọn vào cookie `NEXT_LOCALE` và áp dụng ngay cho toàn bộ giao diện | next-intl locale handler | yes |

### Business Rules

#### BR-001_AllGoogleAccountsAllowed
**Linked FR:** FR-004
**Applies to:** Supabase Google OAuth flow
**Rule:** Tất cả tài khoản Google đều được phép đăng nhập — không có danh sách trắng domain hay email. Supabase không cấu hình bộ lọc email phía máy chủ cho provider này.

**Pseudocode:**
```text
// Không có whitelist domain — mọi tài khoản Google hợp lệ đều được chấp nhận
supabase.auth.signInWithOAuth({ provider: 'google' })
// Supabase xử lý toàn bộ; ứng dụng không kiểm tra domain/email
```

#### BR-002_LoginButtonLoadingState
**Linked FR:** FR-004
**Applies to:** Nút "LOGIN With Google"
**Rule:** Trong khi luồng OAuth đang xử lý, nút đăng nhập chuyển sang trạng thái disabled và hiển thị loading indicator. Người dùng không thể kích hoạt lại cho đến khi luồng kết thúc (thành công hoặc thất bại).

**Pseudocode:**
```text
onClick():
  setIsLoading(true)
  setButtonDisabled(true)
  await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: callbackUrl } })
  // nếu lỗi:
  setIsLoading(false)
  setButtonDisabled(false)
  setError('Đăng nhập không thành công. Vui lòng thử lại.')
```

#### BR-003_ErrorMessagePlacement
**Linked FR:** FR-005
**Applies to:** Khu vực đăng nhập
**Rule:** Thông báo lỗi đăng nhập hiển thị inline bên dưới nút Google (không phải toast). Văn bản cố định: "Đăng nhập không thành công. Vui lòng thử lại." Thông báo biến mất khi người dùng thử lại.

**Pseudocode:**
```text
if authError or userCancelled:
  showInlineError('Đăng nhập không thành công. Vui lòng thử lại.')
  // hiện thị ngay dưới button login, xóa đi khi click lại
```

### Decision Logic

#### DEC-001_AuthRedirectRouting
**subtype:** flow
**Triggers in:** SCR-login — middleware Next.js xử lý mỗi request
**Involved entities:** Session.user (có/không)
**user_visible_outcome:** Người dùng được định tuyến đến đúng trang dựa trên trạng thái xác thực — chưa đăng nhập thấy Login, đã đăng nhập bị chuyển hướng đến /todo.
**Source:** TBD (draft) — middleware.ts (chưa tạo)

```pseudo
if request.path === '/login' AND session.user exists:
  redirect('/todo')
if request.path starts with '/todo' AND NOT session.user:
  redirect('/login')
// các route khác: pass through
```

### State Machines

#### SM-001_LoginButtonAuthState
**Entity:** Login action (nút "LOGIN With Google")
**States:** `idle` → `loading` → (`success` | `error`)

| From | Event | To | Effect |
|------|-------|----|--------|
| idle | click nút Google | loading | disable nút, hiển thị spinner, gọi `signInWithOAuth` |
| loading | OAuth thành công (callback) | success | redirect `/todo` |
| loading | OAuth lỗi / người dùng hủy | error | enable lại nút, hiển thị lỗi inline |
| error | click lại | loading | xóa lỗi, gọi lại OAuth |

### Algorithms

Không áp dụng — màn hình đăng nhập không chứa thuật toán đáng kể (không sort/tính toán/xử lý dữ liệu phức tạp phía client).

### External Integrations

#### INT-001_SupabaseGoogleOAuth
**Service:** Supabase Auth → Google OAuth provider
**Direction:** outbound (browser → Supabase → Google → callback)
**Trigger:** `supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: <callbackUrl> } })`
**Contract:** Supabase đổi authorization code lấy session tại `/auth/callback`; session lưu trong cookie do `@supabase/ssr` quản lý. Tất cả tài khoản Google được phép (không lọc domain). Google client id/secret cấu hình trong Supabase dashboard, không nằm trong repo.
**Failure handling:** lỗi trả về từ lời gọi browser hoặc qua query `/login?error=oauth` (callback redirect) → hiển thị "Đăng nhập không thành công. Vui lòng thử lại."

### Verification

Hành vi được kiểm chứng bởi 17 test case của frame Login (MoMorph screenId `GzbNeVGJHz`) và các Success Criteria SC-001..SC-008 trong tài liệu này — bao gồm điều hướng theo trạng thái xác thực, luồng OAuth, trạng thái loading/lỗi của nút, và mặc định ngôn ngữ VN.

---

**Client behavior:** see behavior-logic.md (client-side patterns — debounce, optimistic UI, polling, upload, realtime), permissions.md (feature flags / experiments / env / locale gates), screen-flow.md (guards / deep-link state restoration / unsaved-changes protection).

## User Stories

### US001_ViewLoginScreen — Xem màn hình đăng nhập (Priority: P0)

**What happens:** Người dùng chưa xác thực điều hướng đến ứng dụng SAA 2025 và thấy màn hình đăng nhập với logo thương hiệu, hình ảnh hero, nội dung giới thiệu bằng ngôn ngữ đã chọn, và nút đăng nhập Google.
**Why this priority:** Đây là điểm vào duy nhất của ứng dụng — không có giao diện nào khác có thể truy cập mà không hoàn thành bước này.
**Independent Test:** Mở ứng dụng khi chưa đăng nhập → màn hình Login hiển thị đầy đủ với logo, hero, nội dung văn bản và nút Google.

**Acceptance Scenarios:**

1. **Given** người dùng chưa xác thực, **When** truy cập `/login`, **Then** thấy header (logo Sun* top-left, bộ chọn ngôn ngữ top-right), hero key-visual, title "ROOT FURTHER", subtitle "Bắt đầu hành trình của bạn cùng SAA 2025.", tagline "Đăng nhập để khám phá!", nút "LOGIN With Google" và footer "Bản quyền thuộc về Sun* © 2025".
2. **Given** người dùng đã xác thực, **When** truy cập `/login`, **Then** bị chuyển hướng tự động đến `/todo`.

**Requirements fulfilled:**
- **FR-001** Bảo vệ route: người dùng chưa xác thực chỉ thấy `/login` — middleware Next.js
- **FR-002** Chuyển hướng người dùng đã xác thực từ `/login` về `/todo` — middleware Next.js

**Rules enforced:** BR-001 (xem BR-001_AllGoogleAccountsAllowed ở trên)

**Verification:**
- **SC-001** Mở `/login` khi chưa đăng nhập → trang Login hiển thị đầy đủ, không lỗi 404/500.
- **SC-002** Mở `/login` khi đã đăng nhập → chuyển hướng ngay đến `/todo`.

---

### US002_SwitchLanguage — Chuyển đổi ngôn ngữ VN/EN (Priority: P1)

**What happens:** Người dùng nhấp vào bộ chọn ngôn ngữ ở góc trên phải (flag + label + chevron), một dropdown xuất hiện với hai tùy chọn VN và EN. Sau khi chọn, cookie `NEXT_LOCALE` được cập nhật, toàn bộ nội dung giao diện chuyển sang ngôn ngữ tương ứng, và trang reload để áp dụng locale mới.
**Why this priority:** Ngôn ngữ là nhu cầu tiếp cận cơ bản — người dùng EN không đọc được nội dung VN mặc định mà không có tùy chọn này.
**Independent Test:** Nhấp vào bộ chọn ngôn ngữ → dropdown hiện 2 tùy chọn → chọn EN → tất cả văn bản chuyển sang tiếng Anh.

**Acceptance Scenarios:**

1. **Given** ngôn ngữ hiện tại là VN, **When** người dùng mở dropdown và chọn EN, **Then** cookie `NEXT_LOCALE` được đặt thành `en`, giao diện hiển thị phiên bản tiếng Anh.
2. **Given** ngôn ngữ hiện tại là EN, **When** người dùng chọn VN, **Then** cookie `NEXT_LOCALE` được đặt thành `vi`, giao diện quay về phiên bản tiếng Việt.
3. **Given** trang được tải lần đầu không có cookie, **When** không có hành động người dùng, **Then** ngôn ngữ mặc định là VN (cờ Việt Nam + nhãn "VN").

**Requirements fulfilled:**
- **FR-003** Bộ chọn ngôn ngữ lưu vào `NEXT_LOCALE` cookie và áp dụng ngay — next-intl locale handler

**Rules enforced:**

#### BR-004_DefaultLocaleVN
**Linked FR:** FR-003
**Applies to:** next-intl middleware configuration
**Rule:** Khi không có cookie `NEXT_LOCALE`, locale mặc định là `vi`. Hai locale được hỗ trợ: `vi` và `en`.

**Pseudocode:**
```text
defaultLocale = 'vi'
locales = ['vi', 'en']
// next-intl middleware đọc NEXT_LOCALE cookie, fallback về defaultLocale
```

**Verification:**
- **SC-003** Nhấp chọn EN → tất cả văn bản trên trang đổi sang tiếng Anh, bao gồm subtitle và tagline.
- **SC-004** Refresh trang sau khi chọn EN → ngôn ngữ được duy trì (cookie vẫn còn).

---

### US003_LoginWithGoogle — Đăng nhập bằng Google OAuth (Priority: P0)

**What happens:** Người dùng nhấp nút "LOGIN With Google", nút chuyển sang trạng thái disabled+loading, trình duyệt chuyển đến Google OAuth consent screen qua Supabase. Nếu thành công → callback Supabase xử lý session → chuyển hướng đến `/todo`. Nếu thất bại hoặc hủy → quay về Login với thông báo lỗi inline.
**Why this priority:** Đây là chức năng cốt lõi duy nhất — không có phương thức đăng nhập thay thế nào.
**Independent Test:** Nhấp nút Login → Google OAuth popup/redirect xuất hiện → hoàn thành → được chuyển đến `/todo` với session hợp lệ.

**Acceptance Scenarios:**

1. **Given** người dùng chưa đăng nhập ở `/login`, **When** nhấp nút "LOGIN With Google", **Then** nút bị disabled và hiển thị loading indicator trong khi OAuth đang xử lý.
2. **Given** OAuth thành công, **When** Supabase callback được xử lý, **Then** session cookie được thiết lập và người dùng được chuyển hướng đến `/todo`.
3. **Given** OAuth thất bại hoặc người dùng hủy, **When** quay về trang Login, **Then** thông báo "Đăng nhập không thành công. Vui lòng thử lại." hiển thị inline dưới nút.

**Requirements fulfilled:**
- **FR-004** Khởi tạo Google OAuth qua `supabase.auth.signInWithOAuth({provider:'google'})` — Supabase Auth
- **FR-005** Hiển thị thông báo lỗi inline khi đăng nhập thất bại/hủy — client component

**Rules enforced:** BR-001, BR-002, BR-003 (xem trên)

**State transitions:**

#### SM-001_LoginButtonStatus
**kind:** ui
**Linked FR:** FR-004

```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> loading : người dùng nhấp nút Login
  loading --> idle : OAuth thất bại hoặc bị hủy
  loading --> success : OAuth thành công + session thiết lập
  success --> [*] : chuyển hướng /todo
```

| From | To | Guard | Side effect |
|------|----|-------|-------------|
| idle | loading | người dùng nhấp nút | nút disabled, spinner hiện |
| loading | idle | OAuth lỗi/hủy | nút re-enabled, thông báo lỗi inline hiện |
| loading | success | Supabase session hợp lệ | chuyển hướng đến /todo |

**External integrations:**

#### INT-001_SupabaseGoogleOAuth
**Linked FR:** FR-004
**Type:** api-call
**Target:** Supabase Auth API → Google OAuth 2.0
**Trigger:** Người dùng nhấp nút "LOGIN With Google"
**Payload:** `{ provider: 'google', options: { redirectTo: '<app-url>/auth/callback' } }` (không có secret)
**Failure handling:** Supabase trả về error object; ứng dụng hiển thị thông báo lỗi inline; không retry tự động.

**Pseudocode:**
```text
const { error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: { redirectTo: `${window.location.origin}/auth/callback` }
})
if (error) showInlineError('Đăng nhập không thành công. Vui lòng thử lại.')
```

**Verification:**
- **SC-005** Nhấp nút Login → nút disabled + loading indicator xuất hiện ngay.
- **SC-006** Đăng nhập Google thành công → chuyển hướng đến `/todo`, session cookie tồn tại.
- **SC-007** Hủy OAuth (đóng popup/tab Google) → quay về `/login`, thông báo lỗi hiển thị inline.
- **SC-008** Đăng nhập xong, mở `/login` lại → tự động chuyển hướng về `/todo`.

---

### Edge Cases

Xem `edge-cases.md`.

## Key Entities

| Entity | Table | Key Columns | Purpose |
|--------|-------|-------------|---------|
| Session (Supabase) | `auth.sessions` (Supabase managed) | `id`, `user_id`, `access_token`, `refresh_token`, `expires_at` | Lưu trữ session OAuth; được đọc bởi middleware để xác minh xác thực |
| User (Supabase) | `auth.users` (Supabase managed) | `id`, `email`, `raw_user_meta_data`, `created_at` | Hồ sơ người dùng Google; được tạo tự động khi đăng nhập lần đầu |
| Locale Preference | `NEXT_LOCALE` cookie (client-side) | key: `NEXT_LOCALE`, values: `vi` \| `en` | Lưu lựa chọn ngôn ngữ của người dùng; được đọc bởi next-intl middleware |

## Artifact References

| Artifact | File | Codes Used | Reviewed |
|----------|------|------------|----------|
| Feature List | plans/260628-0047-login-screen-saa2025/spec/feature-list.md | TBD (draft) | [ ] |
| System Overview | docs/system/system-overview.md | — | [ ] |
| Architecture | docs/system/architecture.md | — | [ ] |
| API Map | docs/generated/api-map.md | TBD (draft) | [ ] |
| Entities | docs/generated/entities.md | TBD (draft) | [ ] |
| Screens | plans/260628-0047-login-screen-saa2025/spec/login/screens.md | TBD (draft) | [ ] |
| Behavior Logic | docs/system/behavior-logic.md | TBD (draft) | [ ] |
| Permissions Matrix | docs/generated/permissions-matrix.md | TBD (draft) | [ ] |
| User Stories | docs/generated/user-stories.md | TBD (draft) | [ ] |

## Assumptions

- Supabase project đã được cấu hình sẵn với Google OAuth provider — ứng dụng chỉ cần `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY` trong `.env.local` (không commit vào repo).
- Google OAuth client ID và secret được quản lý hoàn toàn trong Supabase dashboard — không có trong codebase hay biến môi trường của ứng dụng.
- Tất cả tài khoản Google đều được phép đăng nhập (không có domain whitelist). Nếu cần hạn chế domain, cấu hình tại phía Supabase, không phải trong ứng dụng.
- Trang `/todo` chỉ là placeholder tối giản cho redirect sau đăng nhập; nội dung đầy đủ là phạm vi riêng biệt nằm ngoài tính năng này.
- `@supabase/ssr` xử lý cookie-based session; không dùng localStorage để tránh vấn đề SSR.

## Source Code References

Không có source code nào tồn tại — đây là spec greenfield. Xem `## User Stories` để biết các endpoint và handler dự kiến.

## Unresolved Questions

1. **Auth callback route**: Route `/auth/callback` cần xử lý code exchange từ Supabase sau OAuth — cần xác nhận cấu trúc handler (Next.js Route Handler tại `app/auth/callback/route.ts`).
2. **Error trên URL param**: Khi OAuth thất bại và Supabase redirect về `/login?error=...`, ứng dụng có đọc query param `error` để hiển thị thông báo inline hay chỉ dựa vào state client-side?
