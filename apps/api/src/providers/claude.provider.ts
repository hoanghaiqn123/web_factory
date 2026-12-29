import type Anthropic from "@anthropic-ai/sdk";
import type { IAiErrorMapper } from "../interfaces/ai-error-mapper.interface";
import type { IAiProvider } from "../interfaces/ai-provider.interface";
import type { AiModel, AiRequest, AiResponse, AiStopReason } from "../models/ai";
import { BaseAiProvider } from "./base-ai.provider";

export class ClaudeProvider extends BaseAiProvider implements IAiProvider {
  override readonly id = "claude";
  override readonly name = "Claude";

  constructor(
    private readonly client: Anthropic,
    errorMapper: IAiErrorMapper,
  ) {
    super(errorMapper);
  }

  protected override async fetchModels(): Promise<AiModel[]> {
    const models: AiModel[] = [];
    for await (const model of this.client.models.list()) {
      models.push({ id: model.id, name: model.display_name });
    }
    return models;
  }

  protected override async requestAnswer(request: AiRequest): Promise<AiResponse> {
    // Streaming keeps long answers from hitting HTTP timeouts.
    const message = await this.client.messages
      .stream({
        model: request.model,
        max_tokens: request.maxOutputTokens,
        messages: request.messages,
        ...(request.system && { system: this.toCachedSystem(request.system) }),
      })
      .finalMessage();

    return {
      text: message.content.map((block) => (block.type === "text" ? block.text : "")).join(""),
      stopReason: this.toStopReason(message.stop_reason),
      usage: {
        inputTokens: message.usage.input_tokens,
        cacheReadTokens: message.usage.cache_read_input_tokens ?? 0,
        cacheWriteTokens: message.usage.cache_creation_input_tokens ?? 0,
        outputTokens: message.usage.output_tokens,
      },
    };
  }

  /** Claude only caches what is marked. The system prompt is the part that repeats. */
  private toCachedSystem(system: string): Anthropic.TextBlockParam[] {
    return [{ type: "text", text: system, cache_control: { type: "ephemeral" } }];
  }

  private toStopReason(reason: Anthropic.Message["stop_reason"]): AiStopReason {
    switch (reason) {
      case "end_turn":
      case "stop_sequence":
        return "completed";
      case "max_tokens":
        return "max_tokens";
      case "refusal":
        return "refused";
      default:
        return "other";
    }
  }
}
