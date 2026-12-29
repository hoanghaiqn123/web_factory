export const AI_PROVIDER_IDS = ["claude", "openai", "deepseek"] as const;

export type AiProviderId = (typeof AI_PROVIDER_IDS)[number];

export type AiModel = {
  id: string;
  name: string;
};

/** Something the model may call. `inputSchema` is JSON Schema. */
export type AiTool = { name: string; description: string; inputSchema: Record<string, unknown> };
export type AiToolCall = { id: string; name: string; input: unknown };
export type AiToolResult = { callId: string; text: string; isError: boolean };

export type AiMessage =
  | { role: "user" | "assistant"; content: string }
  /** An answer sent back exactly as the vendor returned it, because it may hold signed reasoning. */
  | { role: "assistant"; turn: unknown }
  | { role: "tool"; results: AiToolResult[] };

export type AiRequest = {
  model: string;
  system?: string | undefined;
  messages: AiMessage[];
  maxOutputTokens: number;
  tools?: AiTool[] | undefined;
  /** Reasoning is billed as output, so simple tasks should ask for little of it. */
  effort?: "low" | undefined;
};

/** The three input counts never overlap, so their sum is the full prompt. */
export type AiUsage = {
  inputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  outputTokens: number;
};

export type AiStopReason = "completed" | "tool_use" | "max_tokens" | "refused" | "other";

export type AiResponse = {
  text: string;
  toolCalls: AiToolCall[];
  /** The whole answer in the vendor's own format, to send back in the next request. */
  turn: unknown;
  stopReason: AiStopReason;
  usage: AiUsage;
};

export type AiProviderModels = {
  id: AiProviderId;
  name: string;
  models: AiModel[];
  /** Set when the provider has a key but its models could not be loaded. */
  error?: string;
};
