import { blueprintPatchSchema } from "@web-factory/schema";
import { z } from "zod";
import type { IProjectService } from "../interfaces/IProjectService";
import type { ITool } from "../interfaces/ITool";
import type { ToolResult } from "../models/Tool";

const inputSchema = blueprintPatchSchema.extend({
  note: z.string().optional().describe("One sentence for the user about what the library cannot do yet"),
});

export class ApplyBlueprintTool implements ITool {
  readonly name = "apply_blueprint";
  readonly description =
    "Creates or changes the site, then checks and saves it. After errors, send only the parts that change: the rest is kept.";
  readonly inputSchema = inputSchema;
  /** Models write the note once, often in a call that still has errors. */
  private note: string | undefined;

  constructor(
    private readonly projectService: IProjectService,
    private readonly projectId: string,
  ) {}

  async run(input: unknown): Promise<ToolResult> {
    const { note, ...patch } = inputSchema.parse(input);
    this.note = note ?? this.note;
    const errors = await this.projectService.patchBlueprint(this.projectId, patch);
    if (errors.length === 0) return { text: "ok", saved: { note: this.note } };
    // Shows which rules models break most, because each mistake costs a turn.
    console.log(JSON.stringify({ event: "blueprint_rejected", projectId: this.projectId, errors }));
    return { text: errors.map(({ path, message }) => `${path}: ${message}`).join("\n"), isError: true };
  }
}
