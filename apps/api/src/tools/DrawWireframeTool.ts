import { wireframeSchema } from "@web-factory/schema";
import { z } from "zod";
import type { ITool } from "../interfaces/ITool";
import type { IWireframeService } from "../interfaces/IWireframeService";
import type { ToolResult } from "../models/Tool";
import { reportSave } from "./ReportSave";

const inputSchema = wireframeSchema.extend({
  note: z.string().optional().describe("For the user: what the library cannot do yet, or which facts are missing"),
});

export class DrawWireframeTool implements ITool {
  readonly name = "draw_wireframe";
  readonly description = "Checks and saves the plan of a site. After errors, send the whole plan again.";
  readonly inputSchema = inputSchema;

  constructor(
    private readonly wireframeService: IWireframeService,
    private readonly projectId: string,
    private readonly prompt: string,
  ) {}

  async run(input: unknown): Promise<ToolResult> {
    const { note, ...wireframe } = inputSchema.parse(input);
    const { projectId } = this;
    const errors = await this.wireframeService.propose(projectId, this.prompt, wireframe);
    return reportSave({ event: "wireframe_rejected", projectId, errors, note });
  }
}
