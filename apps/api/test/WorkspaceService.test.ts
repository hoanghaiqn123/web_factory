import { describe, expect, it } from "vitest";
import { WorkspaceService } from "../src/services/WorkspaceService";
import { createServices } from "./AgentFixtures";
import { NEWSLETTER, STYLE, WIREFRAME } from "./LibraryFixtures";

function create() {
  const { projectService, wireframeService } = createServices();
  return { projectService, wireframeService, service: new WorkspaceService(projectService, wireframeService) };
}

describe("WorkspaceService", () => {
  it("shows what exists of a project", async () => {
    const { service, projectService, wireframeService } = create();
    await expect(service.load("shop")).rejects.toMatchObject({ code: "project_not_found", status: 404 });
    await wireframeService.propose("shop", "Trang đăng ký", WIREFRAME);
    expect(await service.load("shop")).toEqual({ draft: { prompt: "Trang đăng ký", wireframe: WIREFRAME }, site: undefined });
    await projectService.saveBlueprint("shop", NEWSLETTER);
    expect((await service.load("shop")).site).toEqual({ blueprint: NEWSLETTER, publicColumns: [] });
  });

  it("gives the site and its wireframe the same style", async () => {
    const { service, projectService, wireframeService } = create();
    await projectService.saveBlueprint("shop", NEWSLETTER);
    expect((await service.setStyle("shop", STYLE.id)).site?.blueprint.style).toBe(STYLE.id);
    await wireframeService.propose("shop", "x", WIREFRAME);
    await expect(service.setStyle("shop", "vaporwave")).rejects.toMatchObject({ status: 400 });
    expect((await service.setStyle("shop", STYLE.id)).draft?.wireframe.style).toBe(STYLE.id);
  });
});
