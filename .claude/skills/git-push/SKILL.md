---
name: git-push
description: Commit và push code lên nhánh hiện tại, hoặc lên nhánh mới nếu người dùng yêu cầu. Dùng khi người dùng nói "push code", "commit code", "commit và push" hoặc "tạo nhánh mới rồi push".
argument-hint: "[tên nhánh mới, để trống nếu dùng nhánh hiện tại]"
---

# Commit và push

Yêu cầu: $ARGUMENTS

Người dùng chỉ yêu cầu commit thì dừng sau bước 4.

1. **Xem thay đổi:** chạy `git status -sb`, `git diff HEAD` và xem cả file mới. Nếu có secret, file `.env` hoặc file lạ không thuộc dự án thì dừng và báo lại.
2. **Chọn nhánh:** ở lại nhánh hiện tại, kể cả `main`, và không hỏi. Chỉ khi người dùng yêu cầu nhánh mới thì chạy `git switch -c <tên>`. Nếu họ không cho tên, tự đặt theo dạng `feat/...`, `fix/...`, `refactor/...` hoặc `docs/...`.
3. **Kiểm tra:** nếu có sửa code, chạy `pnpm typecheck`, `pnpm lint` và `pnpm test`. Không cần chạy lại nếu đã đạt và code chưa đổi từ đó. Có lỗi thì dừng và báo lại.
4. **Commit:** message bằng tiếng Anh, dòng đầu là câu mệnh lệnh ngắn, như `Add model selector`. Nếu có nhiều thay đổi không liên quan, tách thành nhiều commit. Không có gì để commit thì sang bước 5.
5. **Push:** chạy `git push`, hoặc `git push -u origin HEAD` nếu nhánh chưa có trên remote. Nếu bị từ chối vì remote có commit mới, chạy `git pull --rebase` rồi push lại. Có xung đột thì chạy `git rebase --abort` và báo lại. Không force push.
6. **Báo lại:** tên nhánh, các commit đã push và kết quả kiểm tra.
