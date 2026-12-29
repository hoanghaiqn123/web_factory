import type OpenAI from "openai";
import type { IAiErrorMapper } from "../interfaces/IAiErrorMapper";
import type { IAiProvider } from "../interfaces/IAiProvider";
import type { AiMessage, AiModel, AiRequest, AiResponse, AiStopReason, AiTool } from "../models/Ai";
import { BaseAiProvider } from "./BaseAiProvider";
import { parseToolInput } from "./ParseToolInput";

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
      input: request.messages.flatMap((message) => this.toInputItems(message)),
      max_output_tokens: request.maxOutputTokens,
      // The API keeps responses by default. We send the full conversation each time.
      store: false,
      // Without storage, the reasoning has to travel with the conversation.
      include: ["reasoning.encrypted_content"],
      ...(request.system && { instructions: request.system }),
      ...(request.tools && { tools: request.tools.map((tool) => this.toTool(tool)) }),
      ...(request.effort && { reasoning: { effort: request.effort } }),
    });
    const inputTokens = response.usage?.input_tokens ?? 0;
    const cacheReadTokens = response.usage?.input_tokens_details.cached_tokens ?? 0;
    const cacheWriteTokens = response.usage?.input_tokens_details.cache_write_tokens ?? 0;

    return {
      text: response.output_text,
      toolCalls: response.output.flatMap((item) =>
        item.type === "function_call"
          ? [{ id: item.call_id, name: item.name, input: parseToolInput(item.arguments) }]
          : [],
      ),
      turn: response.output,
      stopReason: this.toStopReason(response),
      usage: {
        inputTokens: inputTokens - cacheReadTokens - cacheWriteTokens,
        cacheReadTokens,
        cacheWriteTokens,
        outputTokens: response.usage?.output_tokens ?? 0,
      },
    };
  }

  private toInputItems(message: AiMessage): OpenAI.Responses.ResponseInputItem[] {
    if (message.role === "tool") {
      return message.results.map(({ callId, text }) => ({ type: "function_call_output", call_id: callId, output: text }));
    }
    if ("turn" in message) return message.turn as OpenAI.Responses.ResponseInputItem[];
    return [message];
  }

  private toTool({ name, description, inputSchema }: AiTool): OpenAI.Responses.FunctionTool {
    // Strict mode does not allow the free-form props of a block.
    return { type: "function", name, description, parameters: inputSchema, strict: false };
  }

  private isTextModel(id: string): boolean {
    return TEXT_MODEL.test(id) && !NON_TEXT_MODEL.test(id) && !DATED_SNAPSHOT.test(id);
  }

  private toStopReason(response: OpenAI.Responses.Response): AiStopReason {
    if (response.incomplete_details?.reason === "max_output_tokens") return "max_tokens";
    if (response.incomplete_details?.reason === "content_filter" || this.hasRefusal(response)) return "refused";
    if (response.status !== "completed") return "other";
    return response.output.some((item) => item.type === "function_call") ? "tool_use" : "completed";
  }

  private hasRefusal(response: OpenAI.Responses.Response): boolean {
    return response.output.some(
      (item) => item.type === "message" && item.content.some((part) => part.type === "refusal"),
    );
  }
}
