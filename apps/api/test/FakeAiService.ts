import type { IAiService } from "../src/interfaces/IAiService";
import type { AiProviderId, AiProviderModels, AiRequest, AiResponse } from "../src/models/Ai";

/** Gives the prepared answers one by one and records the requests. The last answer repeats. */
export class FakeAiService implements IAiService {
  readonly requests: AiRequest[] = [];

  constructor(private readonly answers: Partial<AiResponse>[]) {}

  async listModels(): Promise<AiProviderModels[]> {
    return [];
  }

  async generate(_provider: AiProviderId, request: AiRequest): Promise<AiResponse> {
    const answer = this.answers[Math.min(this.requests.length, this.answers.length - 1)];
    this.requests.push({ ...request, messages: [...request.messages] });
    return {
      text: "",
      toolCalls: [],
      turn: undefined,
      stopReason: answer?.toolCalls ? "tool_use" : "completed",
      usage: { inputTokens: 100, cacheReadTokens: 10, cacheWriteTokens: 1, outputTokens: 20 },
      ...answer,
    };
  }
}
