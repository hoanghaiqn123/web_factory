import type OpenAI from "openai";
import type { IAiErrorMapper } from "../interfaces/ai-error-mapper.interface";
import type { IAiProvider } from "../interfaces/ai-provider.interface";
import type { AiModel, AiRequest, AiResponse, AiStopReason } from "../models/ai";
import { BaseAiProvider } from "./base-ai.provider";

/** `/models` also returns image, audio and older models, with no field to tell them apart. */
const TEXT_MODEL = /^gpt-([5-9]|\d{2,})/;
const NON_TEXT_MODEL = /image|audio|live|realtime|transcribe|tts|search/;
const DATED_SNAPSHOT = /-\d{4}-\d{2}-\d{2}$/;

export class OpenAiProvider extends BaseAiProvider implements IAiProvider {
  override readonly id = "openai";
  override readonly name = "OpenAI";

  constructor(
    private readonly client: OpenAI,
    errorMapper: IAiErrorMapper,
  ) {
    super(errorMapper);
  }

  protected override async fetchModels(): Promise<AiModel[]> {
    const page = await this.client.models.list();
    return page.data
      .filter((model) => this.isTextModel(model.id))
      .sort((a, b) => b.created - a.created)
      .map((model) => ({ id: model.id, name: model.id }));
  }

  protected override async requestAnswer(request: AiRequest): Promise<AiResponse> {
    const response = await this.client.responses.create({
      model: request.model,
      input: request.messages,
      max_output_tokens: request.maxOutputTokens,
      // The API keeps responses by default. We send the full conversation each time.
      store: false,
      ...(request.system && { instructions: request.system }),
    });
    const inputTokens = response.usage?.input_tokens ?? 0;
    const cacheReadTokens = response.usage?.input_tokens_details.cached_tokens ?? 0;
    const cacheWriteTokens = response.usage?.input_tokens_details.cache_write_tokens ?? 0;

    return {
      text: response.output_text,
      stopReason: this.toStopReason(response),
      usage: {
        inputTokens: inputTokens - cacheReadTokens - cacheWriteTokens,
        cacheReadTokens,
        cacheWriteTokens,
        outputTokens: response.usage?.output_tokens ?? 0,
      },
    };
  }

  private isTextModel(id: string): boolean {
    return TEXT_MODEL.test(id) && !NON_TEXT_MODEL.test(id) && !DATED_SNAPSHOT.test(id);
  }

  private toStopReason(response: OpenAI.Responses.Response): AiStopReason {
    if (response.incomplete_details?.reason === "max_output_tokens") return "max_tokens";
    if (response.incomplete_details?.reason === "content_filter" || this.hasRefusal(response)) return "refused";
    return response.status === "completed" ? "completed" : "other";
  }

  private hasRefusal(response: OpenAI.Responses.Response): boolean {
    return response.output.some(
      (item) => item.type === "message" && item.content.some((part) => part.type === "refusal"),
    );
  }
}
