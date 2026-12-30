import { describe, expect, it } from "vitest";
import { z } from "zod";
import { AgentRunner } from "../src/agents/AgentRunner";
import type { AiResponse } from "../src/models/Ai";
import { Toolbox } from "../src/tools/Toolbox";
import { FakeAiService } from "./FakeAiService";

const call = (name: string, input: unknown = {}) => ({ toolCalls: [{ id: name, name, input }], turn: `turn ${name}` });

function run(answers: Partial<AiResponse>[]) {
  const ai = new FakeAiService(answers);
  const saved: unknown[] = [];
  const inputSchema = z.object({});
  const toolbox = new Toolbox([
    { name: "look", description: "", inputSchema, run: async () => ({ text: "found" }) },
    { name: "save", description: "", inputSchema, run: async (input) => ({ text: "ok", saved: { note: `saved ${saved.push(input)}` } }) },
  ]);
  const result = new AgentRunner(ai).run({ provider: "deepseek", model: "m", system: "s", content: "Trang đăng ký", toolbox, maxTurns: 3 });
  return { result, ai, saved };
}

describe("AgentRunner", () => {
  it("runs tools and stops without another model call once something is saved", async () => {
    const { result, ai } = run([call("look"), call("save")]);
    expect(await result).toEqual({
      isSaved: true,
      message: "saved 1",
      turns: 2,
      usage: { inputTokens: 200, cacheReadTokens: 20, cacheWriteTokens: 2, outputTokens: 40 },
    });
    expect(ai.requests[1]?.messages).toMatchObject([
      { role: "user", content: "Trang đăng ký" },
      { role: "assistant", turn: "turn look" },
      { role: "tool", results: [{ callId: "look", text: "found", isError: false }] },
    ]);
  });

  it("sends errors back and returns the last words of the model", async () => {
    const { result, ai } = run([call("other"), { text: "Không làm được." }]);
    expect(await result).toMatchObject({ isSaved: false, message: "Không làm được.", turns: 2 });
    expect(ai.requests[1]?.messages.at(-1)).toMatchObject({ role: "tool", results: [{ isError: true }] });
  });

  it("does not run a call that was cut off", async () => {
    const { result, saved } = run([{ ...call("save"), stopReason: "max_tokens" }]);
    expect(await result).toMatchObject({ isSaved: false, turns: 1 });
    expect(saved).toEqual([]);
  });

  it("gives up after the given number of turns", async () => {
    const { result, ai } = run([call("look")]);
    expect(await result).toMatchObject({ isSaved: false, turns: 3 });
    expect(ai.requests).toHaveLength(3);
  });
});
