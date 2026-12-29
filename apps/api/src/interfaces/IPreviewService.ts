import type { Delivery, PreviewData } from "@web-factory/runtime";

export interface IPreviewService {
  getPage(projectId: string, path: string): Promise<PreviewData>;
  getStyles(projectId: string): Promise<string>;
  getBlockCode(blockId: string): Promise<string>;
  runFlow(projectId: string, from: string, data: unknown): Promise<Delivery[]>;
}
