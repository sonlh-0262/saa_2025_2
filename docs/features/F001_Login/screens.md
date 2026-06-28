---
status: draft
authored_by: takumi
created: 2026-06-27
lang: vi
---

# Screens — Login (SAA 2025)

## Screen List

| Screen Name | What User Sees | What User Can Do |
|-------------|----------------|------------------|
| Login | Header với logo SAA 2025 (top-left) và bộ chọn ngôn ngữ VN/EN (top-right); hero key-visual sóng màu sắc; khối nội dung giới thiệu với title "ROOT FURTHER", subtitle và tagline; nút "LOGIN With Google" màu vàng nhạt; footer "Bản quyền thuộc về Sun* © 2025" cố định ở dưới. | Nhấp nút "LOGIN With Google" để bắt đầu đăng nhập; chuyển đổi ngôn ngữ VN/EN qua dropdown bộ chọn ngôn ngữ. |

## User Journey

1. Người dùng chưa đăng nhập truy cập ứng dụng SAA 2025 và được điều hướng đến màn hình **Login**.
2. Người dùng thấy giao diện thương hiệu Sun* Annual Awards 2025 với hình ảnh hero và lời mời đăng nhập.
3. (Tuỳ chọn) Người dùng nhấp bộ chọn ngôn ngữ góc trên phải, dropdown hiện VN/EN, chọn ngôn ngữ ưa thích — giao diện chuyển ngôn ngữ ngay lập tức.
4. Người dùng nhấp nút "LOGIN With Google" — nút chuyển sang trạng thái loading/disabled.
5. Người dùng hoàn thành xác thực Google trong cửa sổ/tab Google OAuth.
6. Sau khi xác thực thành công, người dùng được chuyển hướng ra khỏi màn hình Login đến trang chính của ứng dụng.

```mermaid
journey
    title Luồng đăng nhập SAA 2025
    section Truy cập
      Mở ứng dụng, thấy màn hình Login: 5: Người dùng
    section Tuỳ chọn
      Chuyển đổi ngôn ngữ VN/EN: 3: Người dùng
    section Xác thực
      Nhấp nút LOGIN With Google: 5: Người dùng
      Hoàn thành Google OAuth: 4: Người dùng
      Chuyển hướng vào ứng dụng: 5: Người dùng
```
