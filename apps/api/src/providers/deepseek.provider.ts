import type OpenAI from "openai";
import type { IAiErrorMapper } from "../interfaces/ai-error-mapper.interface";
import type { IAiProvider } from "../interfaces/ai-provider.interface";
import type { AiModel, AiRequest, AiResponse, AiStopReason } from "../models/ai";
import { BaseAiProvider } from "./base-ai.provider";

/** DeepSeek speaks the OpenAI chat format, so it uses the OpenAI SDK with its own base URL. */
export class DeepSeekProvider extends BaseAiProvider implements IAiProvider {
  override readonly id = "deepseek";
  override readonly name = "DeepSeek";

  constructor(
    private readonly client: OpenAI,
    errorMapper: IAiErrorMapper,
  ) {
    super(errorMapper);
  }

  protected override async fetchModels(): Promise<AiModel[]> {
    const page = await this.client.models.list();
    return page.data.map((model) => ({ id: model.id, name: this.toDisplayName(model) }));
  }

  protected override async requestAnswer(request: AiRequest): Promise<AiResponse> {
    const completion = await this.client.chat.completions.create({
      model: request.model,
      messages: this.toMessages(request),
      max_tokens: request.maxOutputTokens,
    });
    const choice = completion.choices[0];
    const inputTokens = completion.usage?.prompt_tokens ?? 0;
    const cacheReadTokens = completion.usage?.prompt_tokens_details?.cached_tokens ?? 0;

    return {
      text: choice?.message.content ?? "",
      stopReason: this.toStopReason(choice?.finish_reason),
      usage: {
        inputTokens: inputTokens - cacheReadTokens,
        cacheReadTokens,
        cacheWriteTokens: 0,
        outputTokens: completion.usage?.completion_tokens ?? 0,
      },
    };
  }

  private toMessages(request: AiRequest): OpenAI.Chat.ChatCompletionMessageParam[] {
    return request.system
      ? [{ role: "system", content: request.system }, ...request.messages]
      : request.messages;
  }

  /** DeepSeek adds a `name` field that the OpenAI types do not have. */
  private toDisplayName(model: OpenAI.Model): string {
    return "name" in model && typeof model.name === "string" ? model.name : model.id;
  }

  private toStopReason(reason: string | undefined): AiStopReason {
    switch (reason) {
      case "stop":
        return "completed";
      case "length":
        return "max_tokens";
      case "content_filter":
        return "refused";
      default:
        return "other";
    }
  }
}
