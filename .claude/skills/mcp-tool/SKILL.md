---
name: mcp-tool
description: Thêm hoặc sửa công cụ của máy chủ MCP trong apps/mcp. Dùng khi làm việc với search_blocks, get_block, apply_blueprint, propose_block, design_blocks hoặc một công cụ mới.
argument-hint: "[tên công cụ]"
---

# Thêm hoặc sửa công cụ MCP

Công cụ: $ARGUMENTS

1. Xem bảng "Công cụ MCP" trong README. Nếu một công cụ sẵn có làm được việc này, mở rộng nó thay vì thêm mới, vì mô tả của mọi công cụ đều nằm trong ngữ cảnh của agent.
2. Viết mô tả và schema đầu vào trước. Mô tả nói công cụ làm gì và khi nào dùng, tối đa ba câu.
3. Viết phần xử lý theo `.claude/rules/agents-mcp.md`, dùng lại code kiểm tra của `packages/schema`.
4. Viết test cho đầu vào đúng, đầu vào sai và kết quả rỗng. Thêm test xác nhận kết quả không chứa mã nguồn của khối.
5. Đo kích thước mô tả, schema và một kết quả điển hình. Báo lại, và so với trước nếu là sửa công cụ cũ.
6. Chạy typecheck, lint và test, rồi cập nhật bảng công cụ trong README nếu có thay đổi.
