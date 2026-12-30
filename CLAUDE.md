# Web Factory

App vibe code web: người dùng mô tả, agent ghép các khối code có sẵn thành trang web hoàn chỉnh. Thiết kế đầy đủ nằm trong `README.md`. Đọc phần liên quan của README trước khi làm việc ở một mảng mới.

Hai mục tiêu quyết định mọi lựa chọn, theo thứ tự:

1. Giảm token khi tạo ứng dụng mới, nhất là token output.
2. Giảm chi phí triển khai trên Cloudflare.

## Trạng thái

Đã xong giai đoạn 1 của lộ trình trong README. Đã có khung dự án, lớp kết nối model AI (`apps/api`) và màn hình chọn model (`apps/web`). Bản thử biên dịch khối trên Workers đã đạt (`spikes/block-compile`). Đã có định dạng và code kiểm tra của khối, blueprint (`packages/schema`). Trang mẫu 3 khối đã chạy được với BE trong Dynamic Worker (`apps/api/examples`). Máy chủ MCP và agent tạo trang từ mô tả đã chạy được với DeepSeek. Thư viện đã có 16 khối (`packages/blocks`). Đã đo token so với cách để AI viết toàn bộ code (`pnpm measure`), kết quả trong README. Đang làm giai đoạn 3 trước giai đoạn 2, theo các bước trong lộ trình. Đã xong hệ thống phong cách (`packages/styles`), bố cục app mới (`apps/web/src/pages`) và wireframe kéo thả, duyệt rồi mới ghép khối (`WireframeAgent`, `SiteAgent`). Tiếp theo xem lộ trình trong README. Dùng skill `start-phase` để bắt đầu hoặc làm tiếp một giai đoạn.

## Cấu trúc dự kiến

Monorepo pnpm. Chỉ tạo thư mục khi giai đoạn hiện tại cần đến.

| Thư mục | Nội dung |
|---|---|
| `apps/web` | Giao diện Web Factory (React) |
| `apps/api` | Worker: API, agent, máy chủ MCP, Durable Objects |
| `packages/schema` | JSON Schema, kiểu dữ liệu và code kiểm tra của khối và blueprint |
| `packages/compiler` | Biên dịch khối và ghép CSS, chạy được trên Workers |
| `packages/runtime` | Hiển thị trang và chạy luồng BE. `pnpm build:runtime` tạo `dist`, các lệnh ở thư mục gốc tự chạy bước này |
| `packages/blocks` | Mã nguồn các khối ban đầu, chia `fe/` và `be/` |
| `packages/styles` | Tính theme từ phong cách, và các phong cách ban đầu trong `seeds/` |
| `packages/exporter` | Xuất mã nguồn (giai đoạn 5) |

## Ràng buộc

- TypeScript `strict` cho toàn bộ dự án, gồm cả MCP. Không dùng `any`; dữ liệu chưa rõ kiểu thì dùng `unknown` rồi kiểm tra.
- Mọi code BE phải chạy được trên Cloudflare Workers. Không dùng Docker, máy chủ riêng hoặc DB ngoài D1 và SQLite trong Durable Objects khi chưa được người dùng đồng ý.
- Code BE viết theo OOP và SOLID: mỗi class `implements` một interface và nằm trong một file riêng, phụ thuộc truyền qua constructor. Chi tiết trong `.claude/rules/backend-oop.md`.
- `packages/schema` là nguồn định nghĩa duy nhất của khối, blueprint và phong cách. Không khai báo lại các kiểu này ở nơi khác.
- Việc làm được bằng code thường thì không gọi model AI: kiểm tra, ghép blueprint, sinh code từ template, xuất mã nguồn.
- Không thêm thư viện hoặc dịch vụ mới khi chưa chạy skill `cloudflare-check`.
- Không làm tính năng của giai đoạn sau. Nếu thấy cần, nêu ra và hỏi.
- Các mục trong "Cần quyết định" của README là của người dùng. Hỏi, không tự chọn.

## Cách làm việc

- Trả lời và viết tài liệu bằng tiếng Việt. Tên biến, hàm, file và commit message bằng tiếng Anh.
- Trước khi báo xong, chạy typecheck, lint và test của phần đã sửa, rồi báo đúng kết quả. Chưa chạy được thì nói rõ.
- Với code BE, sau khi test đạt thì chạy skill `refactor-be`, rồi chạy lại test. Chưa qua bước này thì chưa báo xong.
- Khi một quyết định làm thay đổi thiết kế, cập nhật README trong cùng lần sửa.
- Chỉ commit, push hoặc deploy khi được yêu cầu. Khi được yêu cầu push, dùng skill `git-push`: đẩy thẳng lên nhánh hiện tại, không tạo nhánh mới nếu người dùng không yêu cầu.
- Không đưa secret vào code. Dùng `apps/api/.env` khi chạy cục bộ và `wrangler secret` khi triển khai.
