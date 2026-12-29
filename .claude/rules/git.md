# Quy tắc Git

- Chỉ commit hoặc push khi người dùng yêu cầu. Yêu cầu "push code" bao gồm cả commit phần chưa commit.
- Commit và push thẳng lên nhánh hiện tại, kể cả `main`. Không tạo nhánh mới và không hỏi có cần tạo không. Quy tắc này thay cho mặc định "đang ở nhánh chính thì tạo nhánh trước".
- Chỉ tạo nhánh mới khi người dùng yêu cầu.
- Không force push, không sửa commit đã push và không bỏ qua hook, trừ khi người dùng yêu cầu rõ.
- Dùng skill `git-push` để thực hiện.
