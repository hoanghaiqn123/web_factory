import type { Context } from "hono";

export interface IPreviewController {
  showPage(context: Context): Promise<Response>;
  getStyles(context: Context): Promise<Response>;
  getBlockCode(context: Context): Promise<Response>;
  runFlow(context: Context): Promise<Response>;
}
