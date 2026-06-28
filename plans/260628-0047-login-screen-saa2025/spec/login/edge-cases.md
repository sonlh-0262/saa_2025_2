---
status: draft
authored_by: takumi
created: 2026-06-27
lang: vi
---

# Edge Cases — Login (SAA 2025)

| Scenario | What Happens | User-Facing Message |
|----------|--------------|---------------------|
| Người dùng nhấp nút Login nhưng đóng popup/tab Google trước khi xác nhận | Luồng OAuth bị hủy; Supabase trả về error; nút được re-enable; thông báo lỗi inline hiển thị dưới nút | "Đăng nhập không thành công. Vui lòng thử lại." |
| Google OAuth thất bại do lỗi phía Google (server error, timeout) | Supabase trả về error object; ứng dụng bắt lỗi và hiển thị thông báo inline; không tự retry | "Đăng nhập không thành công. Vui lòng thử lại." |
| Người dùng đã đăng nhập điều hướng về `/login` | Middleware phát hiện session hợp lệ; chuyển hướng ngay lập tức đến `/todo` | Không có thông báo — chuyển hướng tức thì |
| Người dùng chưa đăng nhập cố gắng truy cập route được bảo vệ (ví dụ `/todo`) | Middleware chặn request; chuyển hướng về `/login` | Không có thông báo — chuyển hướng tức thì |
| Biến môi trường Supabase (`NEXT_PUBLIC_SUPABASE_URL` hoặc `NEXT_PUBLIC_SUPABASE_ANON_KEY`) bị thiếu hoặc không hợp lệ | Supabase client không khởi tạo được; nhấp nút Login không mở OAuth; lỗi runtime xuất hiện | "Đăng nhập không thành công. Vui lòng thử lại." (hoặc ứng dụng không tải — lỗi cấu hình deploy) |
| Người dùng nhấp nút Login nhiều lần nhanh liên tiếp | Nút bị disabled sau lần nhấp đầu tiên; các lần nhấp tiếp theo bị bỏ qua cho đến khi luồng hiện tại kết thúc | Không có thông báo — trạng thái disabled ngăn chặn ngay |
| Cookie `NEXT_LOCALE` bị xóa hoặc không tồn tại | next-intl dùng locale mặc định `vi`; giao diện hiển thị tiếng Việt | Không có thông báo — fallback tự động |
| Session Supabase hết hạn trong khi người dùng đang duyệt trang được bảo vệ | Middleware refresh session tự động qua `@supabase/ssr`; nếu refresh thất bại, chuyển hướng về `/login` | Không có thông báo — chuyển hướng tức thì về Login |
