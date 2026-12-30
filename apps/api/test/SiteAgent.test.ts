import { describe, expect, it } from "vitest";
import { AgentRunner } from "../src/agents/AgentRunner";
import { SiteAgent } from "../src/agents/SiteAgent";
import type { AiResponse } from "../src/models/Ai";
import { FillWireframeTool } from "../src/tools/FillWireframeTool";
import { Toolbox } from "../src/tools/Toolbox";
import { createServices } from "./AgentFixtures";
import { FakeAiService } from "./FakeAiService";
import { NEWSLETTER, WIREFRAME } from "./LibraryFixtures";

const REQUEST = { projectId: "shop", provider: "deepseek", model: "m", prompt: "Trang đăng ký", wireframe: WIREFRAME } as const;
const { blocks, connections } = NEWSLETTER;
const fill = (input: unknown) => ({ toolCalls: [{ id: "fill", name: "fill_wireframe", input }], turn: "turn" });
/** What a model has to send: sections come without their library id. */
const PARTS = blocks.map(({ id, use, props }) => (use.startsWith("be.") ? { id, use, props } : { id, props }));

function build(answers: Partial<AiResponse>[], services = createServices()) {
  const ai = new FakeAiService(answers);
  const { blockService, projectService, projects } = services;
  const agent = new SiteAgent(new AgentRunner(ai), blockService, projectService, (id, wireframe) => {
    return new Toolbox([new FillWireframeTool(projectService, id, wireframe)]);
  });
  return { result: agent.build(REQUEST), ai, projects };
}

describe("SiteAgent", () => {
  it("fills in the wireframe in one call", async () => {
    const { result, ai, projects } = build([fill({ blocks: PARTS, connections, note: "Chưa có bản đồ." })]);
    expect(await result).toMatchObject({ isSaved: true, message: "Chưa có bản đồ.", turns: 1 });
    expect(projects.blueprints.get("shop")).toEqual({ ...NEWSLETTER, style: WIREFRAME.style });
    expect(ai.requests[0]?.system).toContain("be.db-insert@1");
    const content = JSON.stringify(ai.requests[0]?.messages);
    for (const text of ["fe.email-form@2", "Phần form", "page / (Trang chủ)", REQUEST.prompt]) expect(content).toContain(text);
  });

  it("keeps the pages and blocks the user approved", async () => {
    const [hero] = blocks;
    const { result, projects } = build([
      fill({
        blocks: [...PARTS, { id: "extra", use: "fe.hero@1", props: { title: "x" } }, { id: hero?.id, use: "fe.email-form@2" }],
        connections,
        remove: [hero?.id, "/"],
        pages: [],
      }),
    ]);
    expect(await result).toMatchObject({ isSaved: true });
    expect(projects.blueprints.get("shop")).toEqual({ ...NEWSLETTER, style: WIREFRAME.style });
  });

  it("starts from the wireframe and not from the site that was saved before", async () => {
    const services = createServices();
    await services.projectService.saveBlueprint("shop", NEWSLETTER);
    const { result, projects } = build([fill({ connections }), { text: "" }], services);
    expect(await result).toMatchObject({ isSaved: false });
    // The old site stays until the new one is complete.
    expect(projects.blueprints.get("shop")).toEqual(NEWSLETTER);
  });

  it("asks only for the fix, and keeps a note from a call that had errors", async () => {
    const { result, ai } = build([
      fill({ blocks: [...PARTS, { id: "extra", use: "fe.hero@1" }], note: "Chưa có bản đồ." }),
      fill({ connections }),
    ]);
    expect(await result).toMatchObject({ isSaved: true, message: "Chưa có bản đồ.", turns: 2 });
    expect(JSON.stringify(ai.requests[1]?.messages.at(-1))).toContain("blocks.extra: This is not a section of the wireframe");
  });
});
