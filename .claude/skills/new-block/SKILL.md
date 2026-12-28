---
name: new-block
description: Tạo khối FE hoặc BE mới, hoặc phiên bản mới của một khối, trong packages/blocks. Dùng khi người dùng yêu cầu thêm, sửa hoặc nâng cấp một khối.
argument-hint: "[fe|be] [tên khối]"
---

# Tạo khối

Yêu cầu: $ARGUMENTS

1. Kiểm tra `packages/schema` đã có định dạng khối chưa. Nếu chưa, dừng lại và báo cần làm bước đó trước.
2. Tìm trong `packages/blocks` xem có khối tương tự. Nếu thêm một `prop` vào khối đó là đủ, đề xuất tạo phiên bản mới thay vì khối mới.
3. Chốt phần giao tiếp trước khi viết code: mô tả, `props`, cổng vào và ra, quyền. Kiểm tra cổng nối được với các khối liên quan.
4. Viết khối theo `.claude/rules/blocks.md` cùng quy tắc FE hoặc BE (khối BE theo cả `backend-oop.md`), và theo cách tổ chức file của các khối đã có.
5. Viết test:
   - FE: hiển thị với `props` mặc định, phát đúng dữ liệu ở cổng ra, trạng thái lỗi.
   - BE: đầu vào đúng, đầu vào sai, và lỗi từ DB hoặc mạng nếu có dùng.
6. Với khối BE, khi test đã đạt thì chạy skill `refactor-be`.
7. Kiểm tra khối bằng code của `packages/schema`, rồi chạy typecheck, lint và test.
8. Báo lại tên khối, các cổng, quyền và kết quả kiểm tra. Nếu khối cần quyền mạng, xác thực, thanh toán hoặc dữ liệu cá nhân, nói rõ là cần người duyệt.
