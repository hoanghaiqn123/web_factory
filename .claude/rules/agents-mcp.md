---
paths:
  - "apps/api/src/tools/**"
  - "apps/api/src/controllers/McpController.ts"
  - "apps/api/src/agents/**"
---

# Quy tắc cho agent và MCP

## Công cụ MCP

- Đặt tên file và khai báo route theo `backend-oop.md`. Mỗi công cụ là một class trong file riêng ở `tools/`, như `SearchBlocksTool.ts`. Không khai báo công cụ trong `index.ts`.
- Kết quả trả về không chứa mã nguồn, chỉ gồm mô tả ngắn, `ok` hoặc lỗi.
- Lỗi phải nói rõ vị trí và cách sửa trong một câu, để agent sửa được ngay ở lượt sau.
- Danh sách trả về luôn có giới hạn số lượng.
- Cho phép xử lý nhiều khối trong một lần gọi để giảm số lượt.
- Kiểm tra đầu vào bằng code của `packages/schema`, là code mà runtime cũng dùng.
- Công cụ không gọi model AI bên trong.

## Agent trong sản phẩm

- Giai đoạn 1 chỉ dùng một agent. Subagent thuộc giai đoạn 2.
- Tìm khối trong thư viện trước. Chỉ viết khối mới hoặc chia nhỏ khi không có khối phù hợp.
- Giao việc bằng JSON có cấu trúc. Ngữ cảnh của subagent khoảng 1.000 token, tối đa 2 cấp.
- Subagent không được đổi theme, cổng nối hoặc hợp đồng API.
- Phần cố định của prompt đặt trước, phần thay đổi đặt sau, để tận dụng prompt caching.
- Ghi lại số token input, output và cache của mọi lần gọi model.
