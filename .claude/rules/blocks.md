---
paths:
  - "packages/blocks/**"
  - "packages/schema/**"
---

# Quy tắc cho khối

- Mỗi phiên bản nằm trong thư mục `fe/<tên>/v<số>/` hoặc `be/<tên>/v<số>/`, gồm `manifest.json`, đúng một file mã nguồn có `export default`, và test.
- Khối FE chỉ import React, Astryx và StyleX. Khối BE chỉ import kiểu từ `@web-factory/blocks/contracts`.
- Tên khối có dạng `fe.<tên>@<phiên bản>` hoặc `be.<tên>@<phiên bản>`, ví dụ `fe.hero@1`.
- Mỗi khối có đủ: mô tả ngắn, `props`, cổng vào và ra có kiểu, quyền cần dùng, mã nguồn và test.
- Mô tả viết bằng tiếng Anh, tối đa hai câu và 200 ký tự, nói khối làm gì và dùng khi nào. Agent đọc phần này ở mỗi lần tìm, nên mỗi chữ thừa đều tốn token.
- Giữ `props` ít và có giá trị mặc định. Agent chỉ phải ghi những gì khác mặc định.
- `props` chứa liên kết hoặc địa chỉ ảnh phải có `format` là `link` hoặc `image`, để blueprint được kiểm tra.
- Phần nội dung của khối FE rộng tối đa 960, `padding={6}` và căn giữa trang, để các khối thẳng lề với nhau.
- Khối thu thập hoặc hiển thị dữ liệu của khách phải khai báo `privacy` trong manifest: `personal` hoặc `fieldsProp` cho khối thu thập, `publicProp` cho khối hiển thị công khai.
- Phiên bản đã phát hành thì không sửa. Mọi thay đổi, kể cả sửa lỗi, tạo phiên bản mới.
- Khối không import từ `apps/*` hoặc `packages/runtime`, vì khối phải chạy được trong mã nguồn xuất ra.
- Khối không import khối khác. Các khối nối với nhau qua cổng trong blueprint.
- Khối không tự ghi log luồng dữ liệu. Runtime làm việc đó.
