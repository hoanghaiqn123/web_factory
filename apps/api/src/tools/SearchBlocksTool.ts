import { describeBlock } from "@web-factory/schema";
import { z } from "zod";
import type { IBlockRepository } from "../interfaces/IBlockRepository";
import type { ITool } from "../interfaces/ITool";
import type { ToolResult } from "../models/Tool";

const MAX_RESULTS = 20;
const inputSchema = z.object({
  queries: z.array(z.string()).min(1).max(20).describe("One short English query per part of the site"),
});

export class SearchBlocksTool implements ITool {
  readonly name = "search_blocks";
  readonly description = "Finds library blocks for all parts of a site in one call. Returns their props and ports.";
  readonly inputSchema = inputSchema;

  constructor(private readonly blockRepository: IBlockRepository) {}

  async run(input: unknown): Promise<ToolResult> {
    const { queries } = inputSchema.parse(input);
    const words = queries.flatMap((query) => query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
    const manifests = await this.blockRepository.search([...new Set(words)], MAX_RESULTS);
    if (manifests.length === 0) return { text: "The library is empty." };
    const lines = manifests.map(describeBlock);
    // Without this, models search again for the parts they did not find.
    if (manifests.length < MAX_RESULTS) lines.push("This is the whole library. Searching again finds nothing more.");
    return { text: lines.join("\n") };
  }
}
