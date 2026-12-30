import { getBlockName } from "./wireframe";

const NAMES: Record<string, string> = {
  "nav-bar": "Menu",
  hero: "Phần mở đầu",
  "text-section": "Đoạn giới thiệu",
  "feature-grid": "Lưới thẻ",
  "image-gallery": "Thư viện ảnh",
  "info-list": "Bảng thông tin",
  pricing: "Bảng giá",
  faq: "Câu hỏi thường gặp",
  location: "Địa chỉ và bản đồ",
  "email-form": "Ô để lại email",
  form: "Biểu mẫu",
  "data-table": "Danh sách đã lưu",
  footer: "Chân trang",
};

/** Blocks that were added to the library later show their own name. */
export function toBlockLabel(use: string): string {
  const name = getBlockName(use);
  return NAMES[name] ?? name.replaceAll("-", " ");
}
