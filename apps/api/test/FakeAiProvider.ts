import type { IAiProvider } from "../src/interfaces/IAiProvider";
import type { AiModel, AiProviderId, AiRequest, AiResponse } from "../src/models/Ai";

export class FakeAiProvider implements IAiProvider {
  readonly name: string;

  constructor(
    readonly id: AiProviderId,
    private readonly listError?: Error,
  ) {
    this.name = id;
  }

  async listModels(): Promise<AiModel[]> {
    if (this.listError) throw this.listError;
    return [{ id: `${this.id}-model`, name: "Model" }];
  }

  async generate(request: AiRequest): Promise<AiResponse> {
    return {
      text: `${this.id}:${request.model}`,
      toolCalls: [],
      turn: undefined,
      stopReason: "completed",
      usage: { inputTokens: 1, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 1 },
    };
  }
}
