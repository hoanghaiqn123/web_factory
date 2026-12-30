import type { Delivery, PreviewData } from "@web-factory/runtime";

export interface IPreviewService {
  /** @param styleId Shows the page in this style, without saving it. */
  getPage(projectId: string, path: string, styleId?: string): Promise<PreviewData>;
  getStyles(projectId: string): Promise<string>;
  getBlockCode(blockId: string): Promise<string>;
  runFlow(projectId: string, from: string, data: unknown): Promise<Delivery[]>;
}
