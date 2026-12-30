import { blueprintPatchSchema } from "@web-factory/schema";
import type { BlueprintPatch, SchemaError, Wireframe } from "@web-factory/schema";
import { z } from "zod";
import type { IProjectService } from "../interfaces/IProjectService";
import type { ITool } from "../interfaces/ITool";
import type { ToolResult } from "../models/Tool";
import { reportSave } from "./ReportSave";

const inputSchema = blueprintPatchSchema.pick({ connections: true }).extend({
  blocks: z
    .array(
      z.object({
        id: z.string().describe('Id of a section, or your name for a be. block, such as "save-email"'),
        use: z.string().optional().describe('Only for be. blocks: library id, such as "be.db-insert@1"'),
        props: z.record(z.string(), z.unknown()).optional().describe("Merged into the current props. null removes one"),
      }),
    )
    .optional(),
  remove: z.array(z.string()).optional().describe('Ids of be. blocks, or connections written as "a.b -> c.d"'),
  note: z.string().optional().describe("For the user: what the library cannot do yet, or which facts are missing"),
});

type PatchBlock = NonNullable<BlueprintPatch["blocks"]>[number];

/** Fills in an approved wireframe. It cannot change the pages, their order or the blocks of the sections. */
export class FillWireframeTool implements ITool {
  readonly name = "fill_wireframe";
  readonly description =
    "Fills in the sections of the wireframe and adds be. blocks and connections, then checks and saves the site. After errors, send only the parts that change: the rest is kept.";
  readonly inputSchema = inputSchema;
  /** Models write the note once, often in a call that still has errors. */
  private note: string | undefined;

  constructor(
    private readonly projectService: IProjectService,
    private readonly projectId: string,
    private readonly wireframe: Wireframe,
  ) {}

  async run(input: unknown): Promise<ToolResult> {
    const { note, ...patch } = inputSchema.parse(input);
    this.note = note ?? this.note;
    const { projectId } = this;
    const extra = patch.blocks?.filter((block) => this.isExtra(block)) ?? [];
    const errors = await this.projectService.patchBlueprint(projectId, this.keepWireframe(patch));
    // A site that is complete without the extra blocks needs no other turn.
    if (errors.length > 0) errors.unshift(...extra.map(toExtraError));
    return reportSave({ event: "blueprint_rejected", projectId, errors, note: this.note });
  }

  private isExtra({ id, use }: PatchBlock): boolean {
    return use?.startsWith("fe.") === true && !this.isSection(id);
  }

  private keepWireframe({ blocks = [], remove = [], ...patch }: BlueprintPatch): BlueprintPatch {
    const paths = new Set(this.wireframe.pages.map(({ path }) => path));
    return {
      ...patch,
      blocks: blocks.filter((block) => !this.isExtra(block)).map((block) => (this.isSection(block.id) ? { id: block.id, props: block.props } : block)),
      remove: remove.filter((key) => !this.isSection(key) && !paths.has(key)),
    };
  }

  private isSection(id: string): boolean {
    return this.wireframe.sections.some((section) => section.id === id);
  }
}

function toExtraError({ id }: PatchBlock): SchemaError {
  return { path: `blocks.${id}`, message: "This is not a section of the wireframe, so it was left out" };
}
