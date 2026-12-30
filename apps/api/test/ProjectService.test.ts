import { describe, expect, it } from "vitest";
import { ProjectService } from "../src/services/ProjectService";
import { FakeBlockRepository } from "./FakeBlockRepository";
import { FakeProjectRepository } from "./FakeProjectRepository";
import { FakeStyleRepository } from "./FakeStyleRepository";
import { LIBRARY, NEWSLETTER, STYLE } from "./LibraryFixtures";

describe("ProjectService", () => {
  const projects = new FakeProjectRepository();
  const service = new ProjectService(projects, new FakeBlockRepository(LIBRARY), new FakeStyleRepository());

  it("saves a valid blueprint and loads it with its blocks", async () => {
    await service.saveBlueprint("shop", NEWSLETTER);
    const project = await service.load("shop");
    expect(project.blueprint).toEqual(NEWSLETTER);
    expect([...project.library.keys()]).toEqual(["fe.hero@1", "fe.email-form@2", "be.db-insert@1"]);
  });

  it("does not save an invalid blueprint", async () => {
    const blocks = [{ id: "hero", use: "fe.other@1" }];
    await expect(service.saveBlueprint("bad", { language: "en", blocks, pages: [] })).rejects.toMatchObject({
      code: "invalid_blueprint",
      details: [{ path: "blocks.hero.use" }],
    });
    await expect(service.saveBlueprint("bad", undefined)).rejects.toMatchObject({ code: "invalid_blueprint" });
    await expect(service.load("bad")).rejects.toMatchObject({ code: "project_not_found", status: 404 });
  });

  it("loads the style of the site and reports one that does not exist", async () => {
    await service.saveBlueprint("styled", { ...NEWSLETTER, style: STYLE.id });
    expect((await service.load("styled")).style).toEqual(STYLE);
    expect(await service.patchBlueprint("styled", { style: "vaporwave" })).toEqual([
      { path: "style", message: 'There is no style "vaporwave". Available: japandi' },
    ]);
    expect(await service.patchBlueprint("styled", { style: STYLE.id })).toEqual([]);
  });

  it("changes only the style", async () => {
    await service.saveBlueprint("restyled", NEWSLETTER);
    await service.setStyle("restyled", STYLE.id);
    expect((await service.load("restyled")).blueprint).toEqual({ ...NEWSLETTER, style: STYLE.id });
    await expect(service.setStyle("restyled", "vaporwave")).rejects.toMatchObject({ code: "invalid_blueprint" });
    await expect(service.setStyle("none", STYLE.id)).rejects.toMatchObject({ code: "project_not_found" });
  });

  it("drops wrong connections from the draft, so that they need no removal", async () => {
    const { language, blocks, pages, connections } = NEWSLETTER;
    const errors = await service.patchBlueprint("wrong", { language, blocks, pages, connections: [{ from: "form", to: "save.input" }] });
    expect(errors).toEqual([{ path: "connections.form -> save.input", message: '"form" must look like "form.submit"' }]);
    expect(await service.patchBlueprint("wrong", { connections })).toEqual([]);
  });

  it("keeps a wrong change as a draft, so that the next change only holds the fix", async () => {
    const { language, blocks, pages, connections } = NEWSLETTER;
    const [first, ...others] = blocks;
    if (!first) throw new Error("The example has no blocks.");
    const errors = await service.patchBlueprint("draft", { language, blocks: [{ ...first, use: "fe.other@1" }, ...others], pages, connections });
    expect(errors.map(({ path }) => path)).toContain(`blocks.${first.id}.use`);
    await expect(service.load("draft")).rejects.toMatchObject({ code: "project_not_found" });

    expect(await service.patchBlueprint("draft", { blocks: [{ id: first.id, use: first.use }] })).toEqual([]);
    expect((await service.load("draft")).blueprint).toEqual(NEWSLETTER);
    expect(projects.drafts.size).toBe(0);
  });
});
