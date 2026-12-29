import { z } from "zod";
import type { ITool } from "../interfaces/ITool";
import type { IToolbox } from "../interfaces/IToolbox";
import type { AiTool, AiToolCall } from "../models/Ai";
import type { ToolResult } from "../models/Tool";

export class Toolbox implements IToolbox {
  constructor(readonly tools: readonly ITool[]) {}

  describe(): AiTool[] {
    return this.tools.map(({ name, description, inputSchema }) => ({
      name,
      description,
      inputSchema: z.toJSONSchema(inputSchema, { io: "input" }),
    }));
  }

  async call({ name, input }: Pick<AiToolCall, "name" | "input">): Promise<ToolResult> {
    const tool = this.tools.find((candidate) => candidate.name === name);
    if (!tool) {
      const names = this.tools.map((candidate) => candidate.name).join(", ");
      return { text: `There is no tool "${name}". Available: ${names}`, isError: true };
    }
    const parsed = tool.inputSchema.safeParse(input);
    if (!parsed.success) return { text: z.prettifyError(parsed.error), isError: true };
    return tool.run(parsed.data);
  }
}
