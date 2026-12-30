import type { IAgentRunner } from "../interfaces/IAgentRunner";
import type { IAiService } from "../interfaces/IAiService";
import type { AgentResult, AgentTask } from "../models/Agent";
import type { AiMessage, AiToolResult, AiUsage } from "../models/Ai";
import type { ToolResult } from "../models/Tool";

const MAX_OUTPUT_TOKENS = 16_000;

export class AgentRunner implements IAgentRunner {
  constructor(private readonly aiService: IAiService) {}

  async run({ provider, model, system, content, toolbox, maxTurns }: AgentTask): Promise<AgentResult> {
    const tools = toolbox.describe();
    const messages: AiMessage[] = [{ role: "user", content }];
    let usage: AiUsage = { inputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 0 };

    for (let turns = 1; turns <= maxTurns; turns++) {
      const answer = await this.aiService.generate(provider, {
        model,
        system,
        messages,
        tools,
        maxOutputTokens: MAX_OUTPUT_TOKENS,
        effort: "low",
      });
      usage = addUsage(usage, answer.usage);
      // Any other stop reason can leave a call that is cut off and must not run.
      if (answer.stopReason !== "tool_use") return { isSaved: false, message: answer.text, turns, usage };

      const results: AiToolResult[] = [];
      let saved: ToolResult["saved"];
      for (const call of answer.toolCalls) {
        const result = await toolbox.call(call);
        saved = result.saved ?? saved;
        results.push({ callId: call.id, text: result.text, isError: result.isError ?? false });
      }
      if (saved) return { isSaved: true, message: saved.note, turns, usage };
      messages.push({ role: "assistant", turn: answer.turn }, { role: "tool", results });
    }
    return { isSaved: false, turns: maxTurns, usage };
  }
}

function addUsage(a: AiUsage, b: AiUsage): AiUsage {
  return {
    inputTokens: a.inputTokens + b.inputTokens,
    cacheReadTokens: a.cacheReadTokens + b.cacheReadTokens,
    cacheWriteTokens: a.cacheWriteTokens + b.cacheWriteTokens,
    outputTokens: a.outputTokens + b.outputTokens,
  };
}
