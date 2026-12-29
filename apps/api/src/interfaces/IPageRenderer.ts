import type { PreviewData, PreviewUrls } from "@web-factory/runtime";

export type PageOptions = { origin: string; stylesUrl: string; urls: PreviewUrls };

export interface IPageRenderer {
  render(data: PreviewData, options: PageOptions): Response;
}
