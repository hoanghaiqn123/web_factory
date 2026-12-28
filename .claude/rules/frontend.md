---
paths:
  - "apps/web/**"
  - "packages/blocks/fe/**"
---

# Quy tắc FE

- Dùng component của Astryx (`@astryxdesign/core`) trước khi tự viết. Gói `astryx` trên npm là gói khác, không cài.
- Khóa đúng phiên bản Astryx, không dùng `^` hoặc `~`. Tra tài liệu của phiên bản đang cài, vì thư viện còn ở bản beta.
- Màu, font, khoảng cách và bo góc lấy từ biến của theme. Không ghi giá trị cố định trong khối.
- Style riêng viết bằng StyleX. Không thêm Tailwind hoặc thư viện CSS khác.
- Dữ liệu từ server nằm trong TanStack Query. Zustand chỉ giữ state của giao diện. Không chép dữ liệu từ Query sang Zustand.
- Định tuyến, bảng và form dùng TanStack Router, Table và Form.
- Hoạt ảnh phải tôn trọng `prefers-reduced-motion`.
- Xử lý đủ ba trạng thái đang tải, lỗi và rỗng ở nơi có dữ liệu từ server.
