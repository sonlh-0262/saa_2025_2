---
status: draft
authored_by: takumi
created: 2026-06-28
lang: vi
---

# Mô hình phân quyền — SAA 2025

## Tổng quan

Tài liệu này mô tả mô hình kiểm soát truy cập *dự kiến* cho SAA 2025 tại thời điểm thiết kế. Hệ thống hiện chỉ có một cơ chế kiểm soát truy cập: xác thực (authentication). Hệ thống phân quyền theo vai trò (RBAC) chưa được định nghĩa — TBD (draft).

---

## Xác thực (Authentication)

**Phương thức**: Google OAuth thông qua Supabase Auth.

**Phạm vi tài khoản được phép**: **Tất cả tài khoản Google đều được phép đăng nhập** — không giới hạn theo domain (ví dụ: không chỉ `@sun-asterisk.com`). Đây là quyết định đã được xác nhận rõ ràng trong `clarifications.md` (spec item 2.2.1: "tất cả tài khoản Google được phép").

**Luồng xác thực**:

1. Người dùng khởi động luồng OAuth bằng cách nhấn nút đăng nhập trên màn hình `/login`.
2. Supabase Auth xử lý OAuth handshake với Google.
3. Sau khi xác thực thành công, Supabase trả về session và ứng dụng thiết lập session cookie thông qua route `/auth/callback`.
4. Session được làm mới tự động bởi middleware trong mỗi request.

---

## Session

**Cơ chế**: Cookie-based session do `@supabase/ssr` quản lý.

**Vòng đời session**:
- Session được tạo sau khi hoàn tất OAuth callback.
- Session được gia hạn (refresh) tự động trong Next.js middleware (`middleware.ts`) mỗi khi có request đến ứng dụng.
- Session kết thúc khi người dùng đăng xuất (TBD (draft) — chức năng đăng xuất chưa được thiết kế trong scope hiện tại) hoặc khi token hết hạn và không thể gia hạn.

---

## Kiểm soát truy cập route (Route Protection)

Middleware thực thi hai quy tắc điều hướng dựa trên trạng thái xác thực:

| Trạng thái người dùng | Route được truy cập | Hành động |
|---|---|---|
| Chưa xác thực | `/login` | Cho phép — hiển thị màn hình đăng nhập |
| Chưa xác thực | `/auth/callback` | Cho phép — xử lý OAuth callback |
| Chưa xác thực | Các route được bảo vệ (ví dụ: `/todo`) | Redirect → `/login` |
| Đã xác thực | `/login` | Redirect → `/todo` |
| Đã xác thực | `/todo` (và các route được bảo vệ) | Cho phép |

**Route công khai** (không yêu cầu xác thực): `/login`, `/auth/callback`.

**Route được bảo vệ** (yêu cầu session Supabase hợp lệ): `/todo` và các route tương lai (TBD (draft)).

---

## Phân quyền theo vai trò (Authorization / RBAC)

Hệ thống hiện tại **không định nghĩa vai trò hay quyền hạn** ngoài trạng thái đã xác thực / chưa xác thực.

- Tất cả người dùng đã xác thực có cùng mức truy cập.
- Không có phân cấp admin / user / guest tại giai đoạn này.
- Mã quyền (`PERM###`): TBD (draft) — chưa được phân bổ.

RBAC chi tiết hơn sẽ được thiết kế khi có yêu cầu cụ thể từ các tính năng tương lai.

---

## Phần chưa xác định (TBD)

- Chức năng đăng xuất (logout) và hành vi xóa session: TBD (draft).
- Chính sách hết hạn session (session expiry policy): TBD (draft).
- Phân quyền theo vai trò (`PERM###`): TBD (draft).
- Kiểm soát truy cập cho các route tương lai ngoài `/todo`: TBD (draft).
- Audit logging cho các sự kiện xác thực: TBD (draft).
