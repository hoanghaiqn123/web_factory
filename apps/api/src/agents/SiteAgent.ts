import type { IAiService } from "../interfaces/IAiService";
import type { ISiteAgent } from "../interfaces/ISiteAgent";
import type { CreateToolbox } from "../interfaces/IToolbox";
import type { BuildSiteRequest, BuildSiteResult } from "../models/Agent";
import type { AiMessage, AiToolResult, AiUsage } from "../models/Ai";
import type { ToolResult } from "../models/Tool";

const MAX_TURNS = 8;
const MAX_OUTPUT_TOKENS = 16_000;

/** The same for every request, so vendors can cache it. */
const SYSTEM_PROMPT = `You build websites by assembling blocks from a library. You never write code.

1. Call search_blocks once with a query for every part the site needs, including backend parts such as saving data.
2. Call apply_blueprint with the whole site. If it returns errors, call it again with only the parts that change. When it saves, you are done.

Rules:
- Use only the blocks, props and ports that search_blocks returned.
- Pick the style that suits the subject and the mood of the request.
- Put fe. blocks on pages. Never put be. blocks on a page: reach them through connections.
- Connect every in and out port of every block you use, also the ones for failures. One port may have several connections: a saved row can go back to the form and also refresh a list.
- Write the site and the note in the language the request is written in, whatever place it is about and whatever language the defaults are in. Leave out props whose default already fits.
- Name only the services, products and people that the request names, even if the list is short. Never invent facts such as an address, opening hours, prices or a phone number. Name in note the ones the user should give you.
- Never write placeholders such as "Add your address here". Leave that part out and ask for it in note.
- Text must not promise what the site does not do. For example, a form that only saves an email does not send one.
- If the library cannot do a part, build the rest and say so in note. Keep note to one or two short sentences.`;

export class SiteAgent implements ISiteAgent {
  constructor(
    private readonly aiService: IAiService,
    private readonly createToolbox: CreateToolbox,
  ) {}

  async build({ projectId, provider, model, prompt }: BuildSiteRequest): Promise<BuildSiteResult> {
    const toolbox = this.createToolbox(projectId);
    const tools = toolbox.describe();
    const messages: AiMessage[] = [{ role: "user", content: prompt }];
    let usage: AiUsage = { inputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 0 };

    for (let turns = 1; turns <= MAX_TURNS; turns++) {
      const answer = await this.aiService.generate(provider, {
        model,
        system: SYSTEM_PROMPT,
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
    return { isSaved: false, turns: MAX_TURNS, usage };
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
