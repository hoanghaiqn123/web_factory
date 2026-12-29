import type OpenAI from "openai";
import type { IAiErrorMapper } from "../interfaces/IAiErrorMapper";
import type { IAiProvider } from "../interfaces/IAiProvider";
import type { AiMessage, AiModel, AiRequest, AiResponse, AiStopReason, AiTool } from "../models/Ai";
import { BaseAiProvider } from "./BaseAiProvider";
import { parseToolInput } from "./ParseToolInput";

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
      ...(request.tools && { tools: request.tools.map((tool) => this.toTool(tool)) }),
      ...(request.effort && { reasoning_effort: request.effort }),
    });
    const choice = completion.choices[0];
    const inputTokens = completion.usage?.prompt_tokens ?? 0;
    const cacheReadTokens = completion.usage?.prompt_tokens_details?.cached_tokens ?? 0;

    return {
      text: choice?.message.content ?? "",
      toolCalls: (choice?.message.tool_calls ?? []).flatMap((call) =>
        call.type === "function"
          ? [{ id: call.id, name: call.function.name, input: parseToolInput(call.function.arguments) }]
          : [],
      ),
      turn: choice?.message,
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
    const messages = request.messages.flatMap((message) => this.toMessage(message));
    return request.system ? [{ role: "system", content: request.system }, ...messages] : messages;
  }

  private toMessage(message: AiMessage): OpenAI.Chat.ChatCompletionMessageParam[] {
    if (message.role === "tool") {
      return message.results.map(({ callId, text }) => ({ role: "tool", tool_call_id: callId, content: text }));
    }
    // Holds `reasoning_content`, which DeepSeek requires back when the request has tools.
    if ("turn" in message) return [message.turn as OpenAI.Chat.ChatCompletionMessageParam];
    return [message];
  }

  private toTool({ name, description, inputSchema }: AiTool): OpenAI.Chat.ChatCompletionTool {
    return { type: "function", function: { name, description, parameters: inputSchema } };
  }

  /** DeepSeek adds a `name` field that the OpenAI types do not have. */
  private toDisplayName(model: OpenAI.Model): string {
    return "name" in model && typeof model.name === "string" ? model.name : model.id;
  }

  private toStopReason(reason: string | undefined): AiStopReason {
    switch (reason) {
      case "stop":
        return "completed";
      case "tool_calls":
        return "tool_use";
      case "length":
        return "max_tokens";
      case "content_filter":
        return "refused";
      default:
        return "other";
    }
  }
}
