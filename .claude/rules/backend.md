---
paths:
  - "apps/api/**"
  - "apps/mcp/**"
  - "packages/runtime/**"
  - "packages/blocks/be/**"
---

# Quy tắc BE

## Cloudflare

- Ưu tiên API chuẩn web: `fetch`, `Request`, `Response`, Web Crypto. Chỉ dùng API của Node.js khi Workers có hỗ trợ.
- Không giữ trạng thái giữa các request trong biến toàn cục. Dùng Durable Objects hoặc D1.
- Khối BE truy cập dữ liệu qua lớp `db` chung, không gọi thẳng D1 hoặc SQLite của Durable Objects.
- SQL luôn dùng tham số, không ghép chuỗi. Cột dùng để lọc phải có index, vì D1 tính tiền theo số dòng phải quét.
- Thay đổi cấu trúc DB phải có file migration.
- Khi không chắc về giới hạn hoặc giá, tra tài liệu Cloudflare thay vì dựa vào trí nhớ.

## Chạy code của khối

- Code lấy từ DB chỉ chạy trong Dynamic Worker. Không dùng `eval` hoặc `new Function` trong Worker chính.
- Mỗi dự án một Dynamic Worker. Gọi `.get()` với ID cố định theo phiên bản blueprint; không dùng `.load()` cho request thường, vì mỗi lần gọi bị tính là một worker mới.
- Mặc định `globalOutbound: null` và luôn đặt `limits`. Chỉ mở mạng theo quyền mà khối đã khai báo.
- Không truyền binding hoặc secret của Web Factory vào Dynamic Worker.
- Che mật khẩu, token và dữ liệu cá nhân trước khi ghi luồng dữ liệu.
