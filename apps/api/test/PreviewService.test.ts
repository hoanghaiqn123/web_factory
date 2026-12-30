import { beforeEach, describe, expect, it } from "vitest";
import { createBackendPlan, createMainModule } from "../src/services/BackendCode";
import { PageRenderer } from "../src/services/PageRenderer";
import { PreviewService } from "../src/services/PreviewService";
import { ProjectService } from "../src/services/ProjectService";
import { FakeBackendLauncher } from "./FakeBackendLauncher";
import { FakeBlockRepository } from "./FakeBlockRepository";
import { FakeProjectRepository } from "./FakeProjectRepository";
import { FakeStyleRepository } from "./FakeStyleRepository";
import { LIBRARY, NEWSLETTER } from "./LibraryFixtures";

const blocks = new FakeBlockRepository(LIBRARY);
const projects = new ProjectService(new FakeProjectRepository(), blocks, new FakeStyleRepository());
let launcher: FakeBackendLauncher;
let service: PreviewService;

beforeEach(async () => {
  launcher = new FakeBackendLauncher();
  service = new PreviewService(projects, blocks, new FakeStyleRepository(), launcher);
  await projects.saveBlueprint("shop", { ...NEWSLETTER, pages: [...NEWSLETTER.pages, { path: "/news/:id", blocks: ["hero"] }] });
});

describe("getPage", () => {
  it("fills in defaults and keeps backend details on the server", async () => {
    const page = await service.getPage("shop", "/");
    expect(page.blocks.map(({ id, use, outPorts }) => ({ id, use, outPorts }))).toEqual([
      { id: "hero", use: "fe.hero@1", outPorts: [] },
      { id: "form", use: "fe.email-form@2", outPorts: ["submit"] },
    ]);
    expect(page.blocks[0]?.props).toMatchObject({ align: "center" });
    expect(page).toMatchObject({ links: [], serverPorts: ["form.submit"] });
    expect(JSON.stringify(page)).not.toContain("subscribers");
  });

  it("matches paths with parameters and rejects unknown ones", async () => {
    expect((await service.getPage("shop", "/news/12")).blocks).toHaveLength(1);
    for (const path of ["/news", "/news/", "/other"]) {
      await expect(service.getPage("shop", path)).rejects.toMatchObject({ code: "page_not_found" });
    }
  });
});

describe("runFlow", () => {
  it("runs a flow that starts on the page", async () => {
    expect(await service.runFlow("shop", "form.submit", { email: "a@example.com" })).toEqual([{ to: "form.status", data: { ok: true } }]);
    expect(launcher.calls).toEqual([{ projectId: "shop", from: "form.submit", data: { email: "a@example.com" } }]);
  });

  it.each(["save.result", "save.input", "form.other", "form.constructor", "ghost.submit", ""])("does not start from %j", async (from) => {
    await expect(service.runFlow("shop", from, {})).rejects.toMatchObject({ code: "port_not_found" });
    expect(launcher.calls).toEqual([]);
  });

  it("rejects data that does not fit the port", async () => {
    await expect(service.runFlow("shop", "form.submit", { email: 1 })).rejects.toMatchObject({ code: "invalid_data" });
    expect(launcher.calls).toEqual([]);
  });
});

it("serves the code of FE blocks only", async () => {
  expect(await service.getBlockCode("fe.hero@1")).toBe("// fe/hero");
  await expect(service.getBlockCode("be.db-insert@1")).rejects.toMatchObject({ code: "block_not_found" });
});

describe("backend code", () => {
  it("does not change when only the page changes", async () => {
    const createCode = async () => {
      const plan = createBackendPlan(await projects.load("shop"));
      return createMainModule(plan, "runtime.js", new Map([["be.db-insert@1", "block0.js"]]));
    };
    const before = await createCode();
    const [hero, ...others] = NEWSLETTER.blocks;
    await projects.saveBlueprint("shop", { ...NEWSLETTER, blocks: [{ ...hero, props: { title: "New" } }, ...others] });
    expect(await createCode()).toBe(before);
    expect(before).toContain('import Block0 from "./block0.js"');
    expect(before).not.toContain("fe.");
  });
});

it("escapes text that could end the script element", async () => {
  const page = await service.getPage("shop", "/");
  const data = { ...page, blocks: [{ id: "a", use: "fe.hero@1", outPorts: [], props: { title: "</script><script>alert(1)" } }] };
  const options = { origin: "http://localhost", stylesUrl: "/s.css", urls: { flows: "/preview/shop/_/flows", blocks: "/b", locales: "/l", pages: "/preview/shop" } };
  const response = new PageRenderer({ imports: {} }).render(data, options);
  expect(await response.text()).not.toContain("<script>alert");
  expect(response.headers.get("content-security-policy")).toContain("connect-src http://localhost/preview/shop/_/flows;");
});
