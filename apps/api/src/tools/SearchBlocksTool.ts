import { describeBlock } from "@web-factory/schema";
import { z } from "zod";
import type { IBlockRepository } from "../interfaces/IBlockRepository";
import type { IStyleRepository } from "../interfaces/IStyleRepository";
import type { ITool } from "../interfaces/ITool";
import type { ToolResult } from "../models/Tool";

const MAX_RESULTS = 20;
const inputSchema = z.object({
  queries: z.array(z.string()).min(1).max(20).describe("One short English query per part of the site"),
});

export class SearchBlocksTool implements ITool {
  readonly name = "search_blocks";
  readonly description = "Finds library blocks for all parts of a site in one call. Returns their props and ports, and the styles a site can have.";
  readonly inputSchema = inputSchema;

  constructor(
    private readonly blockRepository: IBlockRepository,
    private readonly styleRepository: IStyleRepository,
  ) {}

  async run(input: unknown): Promise<ToolResult> {
    const { queries } = inputSchema.parse(input);
    const words = queries.flatMap((query) => query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
    const [manifests, styles] = await Promise.all([
      this.blockRepository.search([...new Set(words)], MAX_RESULTS),
      this.styleRepository.list(),
    ]);
    if (manifests.length === 0) return { text: "The library is empty." };
    const lines = manifests.map(describeBlock);
    // Without this, models search again for the parts they did not find.
    if (manifests.length < MAX_RESULTS) lines.push("This is the whole library. Searching again finds nothing more.");
    if (styles.length > 0) lines.push("Styles:", ...styles.map(({ id, description }) => `${id}: ${description}`));
    return { text: lines.join("\n") };
  }
}
