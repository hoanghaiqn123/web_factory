import { describe, expect, it } from "vitest";
import { createServices } from "./AgentFixtures";
import { WIREFRAME } from "./LibraryFixtures";

describe("WireframeService", () => {
  it("saves the changes of the user and keeps the request", async () => {
    const { wireframeService } = createServices();
    expect(await wireframeService.propose("shop", "Trang đăng ký", WIREFRAME)).toEqual([]);
    const pages = WIREFRAME.pages.map((page) => ({ ...page, sections: page.sections.toReversed() }));
    await wireframeService.update("shop", { ...WIREFRAME, pages });
    expect(await wireframeService.find("shop")).toEqual({ prompt: "Trang đăng ký", wireframe: { ...WIREFRAME, pages } });
  });

  it("rejects a wrong wireframe and one for an unknown project", async () => {
    const { wireframeService } = createServices();
    const sections = [{ id: "a", use: "fe.none@1", summary: "" }];
    expect(await wireframeService.propose("shop", "x", { ...WIREFRAME, style: "none", sections })).toMatchObject([
      { path: "style" },
      { path: "sections.a.use", message: 'Block "fe.none@1" is not in the library' },
      { path: "pages./.sections" },
      { path: "pages./.sections" },
    ]);
    await expect(wireframeService.update("shop", WIREFRAME)).rejects.toMatchObject({ status: 404 });
    await wireframeService.propose("shop", "x", WIREFRAME);
    await expect(wireframeService.update("shop", {})).rejects.toMatchObject({ code: "invalid_wireframe", status: 400 });
  });
});
