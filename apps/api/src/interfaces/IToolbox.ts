import type { AiTool, AiToolCall } from "../models/Ai";
import type { ToolResult } from "../models/Tool";
import type { ITool } from "./ITool";

/** The tools for one project. */
export interface IToolbox {
  readonly tools: readonly ITool[];
  /** The tools as a model sees them. */
  describe(): AiTool[];
  /** Never throws because of what the model sent. The model gets the mistake as text instead. */
  call(call: Pick<AiToolCall, "name" | "input">): Promise<ToolResult>;
}

export type CreateToolbox = (projectId: string) => IToolbox;
