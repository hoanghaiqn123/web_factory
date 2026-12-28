---
name: cloudflare-check
description: Kiểm tra một thư viện npm hoặc dịch vụ có chạy được trên Cloudflare Workers và tốn bao nhiêu, trước khi thêm vào dự án. Dùng khi định cài thư viện mới, dùng thêm dịch vụ Cloudflare hoặc đổi kiến trúc.
argument-hint: "[thư viện hoặc dịch vụ]"
---

# Kiểm tra với Cloudflare

Cần kiểm tra: $ARGUMENTS

1. **Có cần không?** Xem thư viện đang dùng hoặc API có sẵn đã làm được chưa.
2. **Có chạy được không?** Thư viện chỉ dùng ở FE thì bỏ qua bước này và xem kích thước bundle.
   - Tìm phần phụ thuộc vào API Node.js mà Workers không hỗ trợ, file `.node`, `eval`, hoặc việc ghi file.
   - Với thư viện quan trọng, chạy thử bằng `wrangler dev` thay vì chỉ đọc tài liệu.
3. **Tốn bao nhiêu?** Tra trang giá và giới hạn hiện tại trên `developers.cloudflare.com`. Thêm `index.md` vào cuối URL để lấy bản Markdown. Tính cho mức dùng nhỏ và mức gấp 100 lần.
4. **Có đáng tin không?** Xem tên gói đúng chưa, giấy phép, lần cập nhật gần nhất và số gói phụ thuộc.
5. **Kết luận** một trong ba: dùng, không dùng, hoặc cần thử thêm. Kèm lý do ngắn, chi phí, nguồn và lựa chọn thay thế nếu không dùng.

Không cài đặt gì trong skill này nếu người dùng chưa đồng ý.
