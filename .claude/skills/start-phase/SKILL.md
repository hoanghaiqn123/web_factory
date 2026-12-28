---
name: start-phase
description: Bắt đầu hoặc làm tiếp một giai đoạn trong lộ trình Web Factory. Dùng khi người dùng nói "bắt đầu dự án", "làm giai đoạn 1", "làm tiếp" hoặc hỏi bước tiếp theo là gì.
---

# Bắt đầu hoặc làm tiếp một giai đoạn

1. Đọc mục "Lộ trình" và "Cần quyết định" trong `README.md`, rồi xem code hiện có để biết việc gì đã xong. Không chỉ dựa vào ô đánh dấu.
2. Chọn giai đoạn chưa xong đầu tiên, trừ khi người dùng chỉ định giai đoạn khác.
3. Nếu có mục cần quyết định chặn giai đoạn này, hỏi người dùng trước. Mục không chặn thì chỉ nhắc lại.
4. Chia giai đoạn thành các bước nhỏ, mỗi bước chạy và kiểm tra được. Đặt việc có rủi ro kỹ thuật lên đầu.
5. Trình bày kế hoạch ngắn và chờ đồng ý trước khi viết code.
6. Làm từng bước. Bước có code BE phải qua skill `refactor-be` sau khi test đạt. Cuối mỗi bước, chạy kiểm tra và báo kết quả.
7. Khi xong cả giai đoạn, đánh dấu trong README và cập nhật mục "Trạng thái" của `CLAUDE.md`.

## Thứ tự cho giai đoạn 1

1. **Bản thử biên dịch.** Trên Workers, biên dịch một khối TypeScript dùng Astryx và StyleX, lưu JS và CSS vào D1, rồi hiển thị lên trang. Nếu không được, dừng lại và đưa ra các cách khác kèm chi phí. Kết quả này ảnh hưởng đến định dạng khối.
2. **Khung dự án.** Monorepo pnpm, TypeScript `strict`, lint, test, và `.gitignore` có `node_modules`, `.wrangler`, `.env*`, `.dev.vars*`, `.claude/settings.local.json`. Có script `typecheck`, `lint` và `test` ở thư mục gốc. Lint cho BE phải chặn được: nhiều class trong một file, import vòng, controller import repository, và import class service hoặc repository ngoài `container.ts` và test.
3. **`packages/schema`.** Định dạng khối và blueprint, kèm code kiểm tra.
4. **Một luồng hoàn chỉnh.** Hai hoặc ba khối, từ blueprint viết tay đến trang chạy được với BE trong Dynamic Worker.
5. **Máy chủ MCP**, rồi một agent tạo blueprint qua MCP.
6. **Đủ 10–15 khối.**
7. **Đo token** so với cách để AI viết toàn bộ code, với cùng mô tả và cùng model. Ghi kết quả thật vào README, thay cho số ước tính.
