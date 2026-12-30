import type { Context } from "hono";
import { projectIdSchema, runFlowSchema } from "../dtos/LibraryDto";
import { parseBody, parseInput } from "../dtos/ParseInput";
import type { IPageRenderer } from "../interfaces/IPageRenderer";
import type { IPreviewController } from "../interfaces/IPreviewController";
import type { IPreviewService } from "../interfaces/IPreviewService";

const BLOCK_FILE_EXTENSION = /\.js$/;

export class PreviewController implements IPreviewController {
  constructor(
    private readonly previewService: IPreviewService,
    private readonly pageRenderer: IPageRenderer,
  ) {}

  async showPage(context: Context): Promise<Response> {
    const projectId = this.readProjectId(context);
    const base = `/preview/${projectId}`;
    const { origin, pathname } = new URL(context.req.url);
    const path = pathname.slice(base.length).replace(/\/$/, "") || "/";
    const data = await this.previewService.getPage(projectId, path, context.req.query("style"));
    return this.pageRenderer.render(data, {
      origin,
      stylesUrl: `${base}/_/styles.css`,
      urls: { flows: `${base}/_/flows`, blocks: "/preview/_/blocks", locales: "/locales", pages: base },
    });
  }

  async getStyles(context: Context): Promise<Response> {
    const css = await this.previewService.getStyles(this.readProjectId(context));
    return context.body(css, 200, { "content-type": "text/css; charset=utf-8", "cache-control": "no-cache" });
  }

  async getBlockCode(context: Context): Promise<Response> {
    const blockId = (context.req.param("file") ?? "").replace(BLOCK_FILE_EXTENSION, "");
    const code = await this.previewService.getBlockCode(blockId);
    // A block version never changes, so browsers may keep it forever.
    return context.body(code, 200, {
      "content-type": "text/javascript; charset=utf-8",
      "cache-control": "public, max-age=31536000, immutable",
    });
  }

  async runFlow(context: Context): Promise<Response> {
    const { from, data } = await parseBody(context.req, runFlowSchema);
    const deliveries = await this.previewService.runFlow(this.readProjectId(context), from, data);
    return context.json({ deliveries });
  }

  private readProjectId(context: Context): string {
    return parseInput(context.req.param("projectId"), projectIdSchema);
  }
}
