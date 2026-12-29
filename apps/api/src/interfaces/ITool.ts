import type { z } from "zod";
import type { ToolResult } from "../models/Tool";

/** One action offered to models, both to our own agent and to MCP clients. */
export interface ITool {
  readonly name: string;
  readonly description: string;
  readonly inputSchema: z.ZodObject;
  run(input: unknown): Promise<ToolResult>;
}
