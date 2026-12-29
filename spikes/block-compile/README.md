# Bản thử: biên dịch khối trên Workers

Câu hỏi: có thể lưu một khối TypeScript mới vào D1 rồi hiển thị lên trang đang mở mà không build lại app không?

**Kết luận: được.** Đo ngày 29/12/2026 bằng `wrangler dev` trên máy, chưa chạy trên Cloudflare thật.

## Cách làm

1. Worker nhận mã nguồn khối và chạy Babel một lượt: bỏ kiểu TypeScript, chuyển JSX, chạy plugin StyleX.
2. JS và danh sách quy tắc CSS được lưu vào D1.
3. Trang nạp React, Astryx và StyleX dùng chung qua import map, rồi `import()` khối từ Worker.
4. Worker ghép quy tắc CSS của mọi khối trong trang thành một file.

## Kết quả

| Mục | Số đo |
|---|---|
| Kích thước Worker | 3,3 MB, nén còn 559 KB |
| Biên dịch và lưu một khối | khoảng 14 ms, lần đầu sau khi khởi động khoảng 85 ms |
| Ghép CSS cho trang hai khối | khoảng 3 ms |
| JS của khối mẫu | 1,2 KB |

Thời gian là thời gian chờ của cả request, gồm cả D1 cục bộ, không phải thời gian CPU mà Cloudflare tính tiền.

Đã kiểm tra trong Chrome: component Astryx, state của React, biến theme, `:hover`, media query, keyframes, style có tham số, và hai khối dùng chung class. Worker từ chối cú pháp sai, import ngoài danh sách, `import()` và re-export.

## Điều rút ra

- **Không nạp CSS riêng cho từng khối.** Bản đầu làm vậy và khối nạp sau làm mất `paddingTop` của khối nạp trước. `scripts/check.mjs` có kiểm tra trường hợp này.
- **StyleX cần hai tùy chỉnh.** `unstable_moduleResolution` kiểu `custom` để không đọc file, và `alias` trong `wrangler.jsonc` để không kéo theo `@babel/standalone`. Tùy chọn này còn ghi là `unstable`, nên phải khóa phiên bản StyleX.
- **Không có kiểm tra kiểu.** `const a: number = "x"` vẫn được lưu.

## Chạy lại

```bash
pnpm install
pnpm build:vendor
pnpm check        # cần Google Chrome; đặt CHROME=<đường dẫn> nếu cài ở nơi khác
```
