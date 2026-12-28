---
name: refactor-be
description: Refactor code BE theo OOP, SOLID và design pattern mà không đổi hành vi, có chạy unit test trước và sau. Dùng sau khi viết xong một tính năng hoặc khối BE, khi thấy code trùng lặp, hoặc khi người dùng yêu cầu refactor.
argument-hint: "[file hoặc thư mục]"
---

# Refactor BE

Phạm vi: $ARGUMENTS. Nếu để trống, dùng phần BE vừa thay đổi theo `git status` và `git diff`.

## 1. Có điểm tựa trước khi sửa

- Chạy unit test, typecheck và lint. Nếu có lỗi sẵn, dừng refactor và báo lại.
- Kiểm tra test có bao phủ hành vi sắp đụng đến không. Nếu thiếu, viết thêm test cho hành vi **hiện tại** và chạy đạt trước.
- Ghi lại số test đạt để so sánh ở cuối.

## 2. Tìm vấn đề

Đối chiếu với `.claude/rules/backend-oop.md`:

- Code trùng lặp hoặc gần giống nhau.
- Class làm nhiều việc, file có nhiều class, class không `implements` interface.
- `new` service hoặc repository ở ngoài `container.ts`, phụ thuộc vào class cụ thể, phụ thuộc vòng.
- SQL nằm ngoài repository, nghiệp vụ nằm trong controller.
- `if` hoặc `switch` dài theo loại, hàm dài, lồng nhiều tầng, tên không rõ.

Nếu không có gì đáng sửa, báo như vậy và dừng. Không thêm pattern khi chưa có vấn đề cần giải quyết.

## 3. Sửa từng bước nhỏ

- Mỗi bước chỉ làm một loại thay đổi, rồi chạy test liên quan ngay.
- Test hỏng thì hoàn tác bước đó và tìm nguyên nhân. Chỉ hoàn tác phần mình vừa sửa.
- Không đổi hành vi, API hoặc cổng của khối. Không thêm tính năng. Nếu phát hiện lỗi, báo riêng.
- Không sửa kết quả mong đợi của test để test đạt. Chỉ được sửa import, tên hoặc cách khởi tạo khi cấu trúc thay đổi.
- Khối đã phát hành thì không refactor tại chỗ, phải tạo phiên bản mới.

## 4. Xác nhận

- Chạy lại toàn bộ unit test, typecheck và lint.
- So số test với lúc đầu. Không được có test bị xóa hoặc bỏ qua.
- Báo lại: đã sửa gì, dùng pattern nào và để giải quyết vấn đề gì, kết quả test trước và sau.
