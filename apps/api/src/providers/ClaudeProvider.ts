import type Anthropic from "@anthropic-ai/sdk";
import type { IAiErrorMapper } from "../interfaces/IAiErrorMapper";
import type { IAiProvider } from "../interfaces/IAiProvider";
import type { AiMessage, AiModel, AiRequest, AiResponse, AiStopReason, AiTool } from "../models/Ai";
import { BaseAiProvider } from "./BaseAiProvider";

/** These models answer 400 when a request sets the effort. */
const WITHOUT_EFFORT = /(sonnet|haiku)-4-5/;
const CACHED = { cache_control: { type: "ephemeral" } } as const;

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
        messages: request.messages.map((message) => this.toMessage(message)),
        ...(request.system && { system: this.toCachedSystem(request.system) }),
        // Caches the conversation so far, because a tool loop sends it again on every turn.
        ...(request.tools && { tools: request.tools.map((tool) => this.toTool(tool)), ...CACHED }),
        ...(request.effort && !WITHOUT_EFFORT.test(request.model) && { output_config: { effort: request.effort } }),
      })
      .finalMessage();

    return {
      text: message.content.map((block) => (block.type === "text" ? block.text : "")).join(""),
      toolCalls: message.content.flatMap((block) =>
        block.type === "tool_use" ? [{ id: block.id, name: block.name, input: block.input }] : [],
      ),
      turn: message.content,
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
    return [{ type: "text", text: system, ...CACHED }];
  }

  private toMessage(message: AiMessage): Anthropic.MessageParam {
    if (message.role === "tool") {
      const results = message.results.map(({ callId, text, isError }) => ({
        type: "tool_result" as const,
        tool_use_id: callId,
        content: text,
        is_error: isError,
      }));
      return { role: "user", content: results };
    }
    if ("turn" in message) return { role: "assistant", content: message.turn as Anthropic.ContentBlockParam[] };
    return message;
  }

  private toTool({ name, description, inputSchema }: AiTool): Anthropic.Tool {
    return { name, description, input_schema: inputSchema as Anthropic.Tool.InputSchema };
  }

  private toStopReason(reason: Anthropic.Message["stop_reason"]): AiStopReason {
    switch (reason) {
      case "end_turn":
      case "stop_sequence":
        return "completed";
      case "tool_use":
        return "tool_use";
      case "max_tokens":
        return "max_tokens";
      case "refusal":
        return "refused";
      default:
        return "other";
    }
  }
}
