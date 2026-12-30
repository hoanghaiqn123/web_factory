import { describe, expect, it } from "vitest";
import { ProjectService } from "../src/services/ProjectService";
import { ApplyBlueprintTool } from "../src/tools/ApplyBlueprintTool";
import { SearchBlocksTool } from "../src/tools/SearchBlocksTool";
import { Toolbox } from "../src/tools/Toolbox";
import { FakeBlockRepository } from "./FakeBlockRepository";
import { FakeProjectRepository } from "./FakeProjectRepository";
import { FakeStyleRepository } from "./FakeStyleRepository";
import { LIBRARY, NEWSLETTER } from "./LibraryFixtures";

function createToolbox(library = LIBRARY) {
  const blocks = new FakeBlockRepository(library);
  const service = new ProjectService(new FakeProjectRepository(), blocks, new FakeStyleRepository());
  return new Toolbox([new SearchBlocksTool(blocks, new FakeStyleRepository()), new ApplyBlueprintTool(service, "shop")]);
}

describe("Toolbox", () => {
  it("describes blocks without their source", async () => {
    const { text } = await createToolbox().call({ name: "search_blocks", input: { queries: ["hero"] } });
    expect(text).toContain("fe.hero@1");
    expect(text).toContain("whole library");
    // The fixtures' source is a comment that holds the folder of the block.
    expect(text).not.toContain("// fe/hero");
  });

  it("says that the library is empty", async () => {
    const result = await createToolbox([]).call({ name: "search_blocks", input: { queries: ["hero"] } });
    expect(result).toEqual({ text: "The library is empty." });
  });

  it("answers only ok when the site is saved", async () => {
    const result = await createToolbox().call({ name: "apply_blueprint", input: NEWSLETTER });
    expect(result).toEqual({ text: "ok", saved: { note: undefined } });
  });

  it("explains each mistake with its place", async () => {
    const toolbox = createToolbox();
    const input = { language: "en", blocks: [{ id: "hero", use: "fe.none@1" }], pages: [{ path: "/", blocks: ["hero"] }] };
    expect(await toolbox.call({ name: "apply_blueprint", input })).toMatchObject({
      isError: true,
      text: expect.stringContaining("blocks.hero.use: ") as string,
    });
    expect(await toolbox.call({ name: "search_blocks", input: "{broken" })).toMatchObject({ isError: true });
    expect(await toolbox.call({ name: "other", input: {} })).toEqual({
      isError: true,
      text: 'There is no tool "other". Available: search_blocks, apply_blueprint',
    });
  });

  it("stays small, because every request carries it", () => {
    expect(JSON.stringify(createToolbox().describe()).length).toBeLessThan(2_500);
  });
});
