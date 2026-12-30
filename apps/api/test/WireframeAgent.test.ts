import { describe, expect, it } from "vitest";
import { AgentRunner } from "../src/agents/AgentRunner";
import { WireframeAgent } from "../src/agents/WireframeAgent";
import { StyleService } from "../src/services/StyleService";
import { DrawWireframeTool } from "../src/tools/DrawWireframeTool";
import { Toolbox } from "../src/tools/Toolbox";
import { createServices } from "./AgentFixtures";
import { FakeAiService } from "./FakeAiService";
import { FakeStyleRepository } from "./FakeStyleRepository";
import { STYLE, WIREFRAME } from "./LibraryFixtures";

const draw = (input: unknown) => ({ toolCalls: [{ id: "draw", name: "draw_wireframe", input }], turn: "turn" });

describe("WireframeAgent", () => {
  it("offers sections and styles, and saves the plan with the request", async () => {
    const ai = new FakeAiService([draw({ ...WIREFRAME, style: "none" }), draw({ ...WIREFRAME, note: "Cần địa chỉ." })]);
    const { blockService, wireframeService, wireframes } = createServices();
    const agent = new WireframeAgent(new AgentRunner(ai), blockService, new StyleService(new FakeStyleRepository()), (id, prompt) => {
      return new Toolbox([new DrawWireframeTool(wireframeService, id, prompt)]);
    });
    const result = await agent.draw({ projectId: "shop", provider: "deepseek", model: "m", prompt: "Trang đăng ký" });

    expect(result).toMatchObject({ isSaved: true, message: "Cần địa chỉ.", turns: 2 });
    expect(wireframes.drafts.get("shop")).toEqual({ prompt: "Trang đăng ký", wireframe: WIREFRAME });
    const system = ai.requests[0]?.system;
    expect(system).toContain("fe.hero@1: ");
    expect(system).toContain(`${STYLE.id}: `);
    // Data and logic are worked out after the user approved the sections.
    expect(system).not.toContain("be.db-insert@1: ");
    expect(JSON.stringify(ai.requests[1]?.messages.at(-1))).toContain('There is no style \\"none\\"');
  });
});
