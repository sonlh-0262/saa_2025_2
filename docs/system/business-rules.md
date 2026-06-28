# Business Rules

{Plain-language rules that the system enforces. Sourced from as-built behavior logic and route handling.
NO `**Source:** path:line` citations — that is the technical spec's job.
Source artifact links point to generated docs only, not raw code.}

### Tất cả tài khoản Google được phép đăng nhập
**Applies when:** Người dùng thực hiện đăng nhập qua Google OAuth
**Says:** Hệ thống không giới hạn domain email — bất kỳ tài khoản Google hợp lệ nào cũng được phép đăng nhập. Không có whitelist domain (ví dụ: không chỉ `@sun-asterisk.com`).
**Source artifact:** [permissions.md](../../docs/system/permissions.md)

---

### Người dùng chưa đăng nhập không thể truy cập trang được bảo vệ
**Applies when:** Người dùng chưa có session hợp lệ cố truy cập `/todo` hoặc các trang được bảo vệ tương lai
**Says:** Hệ thống tự động chuyển hướng họ về trang đăng nhập (`/login`). Không hiển thị thông báo lỗi — chỉ redirect.
**Source artifact:** [permissions-matrix.md](../../docs/generated/permissions-matrix.md)

---

### Người dùng đã đăng nhập không thể truy cập trang đăng nhập
**Applies when:** Người dùng đã có session hợp lệ và cố truy cập `/login` (ví dụ: gõ URL thủ công)
**Says:** Hệ thống tự động chuyển hướng họ về `/todo`. Trang đăng nhập không được hiển thị cho người đã authed.
**Source artifact:** [permissions-matrix.md](../../docs/generated/permissions-matrix.md)

---

### Lỗi OAuth hiển thị thông báo inline
**Applies when:** OAuth callback thất bại (user hủy, lỗi Supabase, lỗi mạng) hoặc `signInWithOAuth` trả về lỗi
**Says:** Người dùng thấy thông báo lỗi inline trên màn hình đăng nhập (không redirect sang trang lỗi riêng). Nút đăng nhập trở lại trạng thái bình thường. Người dùng có thể thử lại.
**Source artifact:** [behavior-logic.md](../../docs/generated/behavior-logic.md)

---

### Chỉ chuyển hướng đến đường dẫn nội bộ sau OAuth
**Applies when:** OAuth callback nhận tham số `next` trong URL
**Says:** Hệ thống chỉ chấp nhận đường dẫn tương đối (bắt đầu bằng `/`, không bắt đầu bằng `//`). Đường dẫn ngoài domain bị từ chối và được thay bằng `/todo`. Quy tắc này bảo vệ người dùng khỏi open-redirect attack.
**Source artifact:** [permissions-matrix.md](../../docs/generated/permissions-matrix.md)

---

### Ngôn ngữ phải thuộc danh sách hợp lệ
**Applies when:** Người dùng chuyển đổi ngôn ngữ trên màn hình đăng nhập
**Says:** Hệ thống chỉ chấp nhận `vi` (Tiếng Việt) và `en` (English). Bất kỳ giá trị nào khác bị từ chối — server action báo lỗi và không set cookie. Quy tắc này ngăn việc đặt cookie tùy ý vào trình duyệt.
**Source artifact:** [api-map.md](../../docs/generated/api-map.md)

---

### Session được làm mới tự động trên mỗi request
**Applies when:** Mọi request đến ứng dụng (trừ static assets)
**Says:** Hệ thống tự động gia hạn session Supabase trên mỗi request mà không cần người dùng làm gì. Session không bị hết hạn đột ngột khi người dùng đang dùng app. Cookie mới được set trong response.
**Source artifact:** [behavior-logic.md](../../docs/generated/behavior-logic.md)

---

### Nút đăng nhập bị vô hiệu hóa trong khi đang xử lý
**Applies when:** Người dùng đã click nút "Sign in with Google" và đang chờ redirect
**Says:** Nút đăng nhập chuyển sang trạng thái loading và bị vô hiệu hóa cho đến khi trình duyệt được redirect. Điều này ngăn người dùng click nhiều lần và tạo nhiều OAuth request trùng lặp.
**Source artifact:** [screen-flow.md](../../docs/generated/screen-flow.md)
