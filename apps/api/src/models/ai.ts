export const AI_PROVIDER_IDS = ["claude", "openai", "deepseek"] as const;

export type AiProviderId = (typeof AI_PROVIDER_IDS)[number];

export type AiModel = {
  id: string;
  name: string;
};

export type AiMessage = {
  role: "user" | "assistant";
  content: string;
};

export type AiRequest = {
  model: string;
  system?: string | undefined;
  messages: AiMessage[];
  maxOutputTokens: number;
};

/** The three input counts never overlap, so their sum is the full prompt. */
export type AiUsage = {
  inputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  outputTokens: number;
};

export type AiStopReason = "completed" | "max_tokens" | "refused" | "other";

export type AiResponse = {
  text: string;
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
