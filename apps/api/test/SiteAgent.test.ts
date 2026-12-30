import { describe, expect, it } from "vitest";
import { SiteAgent } from "../src/agents/SiteAgent";
import type { AiResponse } from "../src/models/Ai";
import { ProjectService } from "../src/services/ProjectService";
import { ApplyBlueprintTool } from "../src/tools/ApplyBlueprintTool";
import { SearchBlocksTool } from "../src/tools/SearchBlocksTool";
import { Toolbox } from "../src/tools/Toolbox";
import { FakeAiService } from "./FakeAiService";
import { FakeBlockRepository } from "./FakeBlockRepository";
import { FakeProjectRepository } from "./FakeProjectRepository";
import { FakeStyleRepository } from "./FakeStyleRepository";
import { LIBRARY, NEWSLETTER } from "./LibraryFixtures";

const REQUEST = { projectId: "shop", provider: "deepseek", model: "m", prompt: "Trang đăng ký" } as const;
const call = (name: string, input: unknown) => ({ toolCalls: [{ id: name, name, input }], turn: `turn ${name}` });

function build(answers: Partial<AiResponse>[]) {
  const ai = new FakeAiService(answers);
  const blocks = new FakeBlockRepository(LIBRARY);
  const projects = new FakeProjectRepository();
  const service = new ProjectService(projects, blocks, new FakeStyleRepository());
  const agent = new SiteAgent(ai, (id) => new Toolbox([new SearchBlocksTool(blocks, new FakeStyleRepository()), new ApplyBlueprintTool(service, id)]));
  return { result: agent.build(REQUEST), ai, projects };
}

describe("SiteAgent", () => {
  it("searches, saves and stops without another model call", async () => {
    const { result, ai, projects } = build([
      call("search_blocks", { queries: ["hero"] }),
      call("apply_blueprint", { ...NEWSLETTER, note: "Chưa có bản đồ." }),
    ]);
    expect(await result).toEqual({
      isSaved: true,
      message: "Chưa có bản đồ.",
      turns: 2,
      usage: { inputTokens: 200, cacheReadTokens: 20, cacheWriteTokens: 2, outputTokens: 40 },
    });
    expect(projects.blueprints.get("shop")).toEqual(NEWSLETTER);
    expect(ai.requests[1]?.messages).toMatchObject([
      { role: "user", content: REQUEST.prompt },
      { role: "assistant", turn: "turn search_blocks" },
      { role: "tool", results: [{ callId: "search_blocks", isError: false }] },
    ]);
  });

  it("sends errors back to the model", async () => {
    const { result, ai } = build([call("apply_blueprint", { blocks: [{ id: "a", use: "fe.none@1" }] }), { text: "Không làm được." }]);
    expect(await result).toMatchObject({ isSaved: false, message: "Không làm được.", turns: 2 });
    expect(ai.requests[1]?.messages.at(-1)).toMatchObject({ role: "tool", results: [{ isError: true }] });
  });

  it("keeps a note from a call that had errors", async () => {
    const { result } = build([
      call("apply_blueprint", { ...NEWSLETTER, connections: [], note: "Chưa có bản đồ." }),
      call("apply_blueprint", { connections: NEWSLETTER.connections }),
    ]);
    expect(await result).toMatchObject({ isSaved: true, message: "Chưa có bản đồ.", turns: 2 });
  });

  it("does not run a call that was cut off", async () => {
    const { result, projects } = build([{ ...call("apply_blueprint", NEWSLETTER), stopReason: "max_tokens" }]);
    expect(await result).toMatchObject({ isSaved: false, turns: 1 });
    expect(projects.blueprints.size).toBe(0);
  });

  it("gives up after a fixed number of turns", async () => {
    const { result, ai } = build([call("search_blocks", { queries: ["hero"] })]);
    expect(await result).toMatchObject({ isSaved: false, turns: 8 });
    expect(ai.requests).toHaveLength(8);
  });
});
