import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { unstable_startWorker } from "wrangler";
import { NEWSLETTER, WIREFRAME } from "./LibraryFixtures";

const run = promisify(execFile);
const ROOT = join(import.meta.dirname, "..");
const BLOCKS = join(ROOT, "../../packages/blocks");
const TITLE = String(NEWSLETTER.blocks[0]?.props.title);
const SOURCES = ["fe/hero/v1/Hero.tsx", "fe/email-form/v2/EmailForm.tsx", "be/db-insert/v1/DbInsert.ts"];

/** Runs the real Worker with D1, a Durable Object and a Dynamic Worker, on an empty local database. */
describe("preview on a real Worker", () => {
  let worker: Awaited<ReturnType<typeof unstable_startWorker>>;
  let folder: string;

  const send = async (method: string, path: string, body?: unknown) => {
    const response = await worker.fetch(`http://localhost${path}`, { method, ...(body !== undefined && { body: JSON.stringify(body) }) });
    const text = await response.text();
    return { status: response.status, headers: response.headers, text, json: () => JSON.parse(text) as unknown };
  };
  const callTool = async (project: string, name: string, args: unknown) => {
    const response = await worker.fetch(`http://localhost/mcp/${project}`, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }),
    });
    const text = await response.text();
    // The answer is plain JSON or one server-sent event.
    const { result } = JSON.parse(/^data: (.*)$/m.exec(text)?.[1] ?? text) as { result: { content: { text: string }[]; isError?: boolean } };
    return { text: result.content[0]?.text ?? "", isError: result.isError ?? false };
  };
  const submit = (project: string, data: unknown) => send("POST", `/preview/${project}/_/flows`, { from: "form.submit", data });

  beforeAll(async () => {
    folder = await mkdtemp(join(tmpdir(), "web-factory-"));
    const persist = join(folder, "state");
    await run("npx", ["wrangler", "d1", "migrations", "apply", "DB", "--local", "--persist-to", persist], { cwd: ROOT, env: { ...process.env, CI: "true" } });
    await run("node", ["scripts/seed-styles.mjs", "--local", "--persist-to", persist], { cwd: ROOT });
    // Only a model draws wireframes, so this one goes straight into the database.
    const insert = `INSERT INTO wireframes (id, prompt, wireframe) VALUES ('shop', 'Trang đăng ký', '${JSON.stringify(WIREFRAME)}')`;
    await run("npx", ["wrangler", "d1", "execute", "DB", "--local", "--persist-to", persist, "--command", insert], { cwd: ROOT, env: { ...process.env, CI: "true" } });
    worker = await unstable_startWorker({
      config: join(ROOT, "wrangler.jsonc"),
      envFiles: [],
      bindings: { ENVIRONMENT: { type: "plain_text", value: "development" } },
      dev: { persist, logLevel: "error", inspector: false, watch: false, server: { port: 0 } },
    });
    for (const path of SOURCES) {
      const manifest: unknown = JSON.parse(await readFile(join(BLOCKS, path, "../manifest.json"), "utf8"));
      const { status, text } = await send("POST", "/api/blocks", { manifest, source: await readFile(join(BLOCKS, path), "utf8") });
      expect(status, text).toBe(201);
    }
    for (const project of ["shop", "cafe"]) {
      expect((await send("PUT", `/api/projects/${project}/blueprint`, NEWSLETTER)).status).toBe(200);
    }
  }, 60_000);

  afterAll(async () => {
    await worker?.dispose();
    await rm(folder, { recursive: true, force: true });
  });

  it("does not replace a published block", async () => {
    const manifest: unknown = JSON.parse(await readFile(join(BLOCKS, "fe/hero/v1/manifest.json"), "utf8"));
    expect((await send("POST", "/api/blocks", { manifest, source: "export default () => null;" })).status).toBe(409);
    expect((await send("GET", "/preview/_/blocks/fe.hero@1.js")).text).toContain("Heading");
  });

  it("serves the page, its styles and its blocks", async () => {
    const page = await send("GET", "/preview/shop/");
    expect(page.text).toContain(TITLE);
    expect(page.headers.get("content-security-policy")).toContain("sandbox allow-scripts allow-forms allow-popups");
    expect((await send("GET", "/preview/shop/_/styles.css")).text).toContain("@layer reset, astryx-base, astryx-theme, block.priority1");
    expect((await send("GET", "/preview/_/blocks/fe.hero@1.js")).headers.get("access-control-allow-origin")).toBe("*");
    expect((await send("GET", "/preview/shop/missing")).status).toBe(404);
    expect((await send("GET", "/preview/none/")).status).toBe(404);
  });

  it("shows a page in another style without saving it", async () => {
    const { styles } = (await send("GET", "/api/styles")).json() as { styles: { id: string }[] };
    expect(styles.map(({ id }) => id)).toContain("bauhaus");
    expect((await send("GET", "/preview/shop/?style=bauhaus")).text).toContain('"id":"bauhaus"');
    expect((await send("GET", "/preview/shop/")).text).not.toContain('"id":"bauhaus"');
    expect((await send("GET", "/preview/shop/?style=none")).status).toBe(404);
  });

  it("saves another style for a site", async () => {
    const saved = await send("PUT", "/api/projects/cafe/style", { style: "swiss" });
    expect(saved.json()).toEqual({ style: "swiss", site: { publicColumns: [], previewPath: "/preview/cafe/" } });
    expect((await send("GET", "/api/projects/cafe")).json()).toMatchObject({ style: "swiss" });
    expect((await send("GET", "/preview/cafe/")).text).toContain('"id":"swiss"');
    expect((await send("PUT", "/api/projects/cafe/style", { style: "No!" })).status).toBe(400);
  });

  it("lists the blocks for a wireframe, and saves changes only when there is one", async () => {
    const { blocks } = (await send("GET", "/api/blocks")).json() as { blocks: { id: string }[] };
    expect(blocks.map(({ id }) => id)).toEqual(["fe.email-form@2", "fe.hero@1"]);
    const changed = { ...WIREFRAME, pages: WIREFRAME.pages.map((page) => ({ ...page, sections: page.sections.toReversed() })) };
    expect((await send("PUT", "/api/projects/shop/wireframe", { wireframe: changed })).status).toBe(200);
    expect((await send("GET", "/api/projects/shop")).json()).toMatchObject({ prompt: "Trang đăng ký", wireframe: changed });
    expect((await send("PUT", "/api/projects/cafe/wireframe", { wireframe: WIREFRAME })).status).toBe(404);
    const model = { provider: "deepseek", model: "m" };
    expect((await send("POST", "/api/projects/cafe/build", { ...model, wireframe: WIREFRAME })).status).toBe(404);
    expect((await send("POST", "/api/projects/cafe/wireframe", { ...model, prompt: " " })).status).toBe(400);
  });

  it("finds blocks through MCP, best match first, without their source", async () => {
    const found = await callTool("bot", "search_blocks", { queries: ["saving rows \"OR* (database"] });
    expect(found.isError).toBe(false);
    expect(found.text.match(/^\S+@\d+/gm)).toHaveLength(3);
    expect(found.text).toMatch(/^be\.db-insert@1/);
    expect(found.text).not.toMatch(/import|export|class /);
    // Without a match, the model still sees what exists.
    expect((await callTool("bot", "search_blocks", { queries: ["!!"] })).text).toContain("fe.hero@1");
  });

  it("builds a site through MCP and keeps the draft between calls", async () => {
    const { blocks, pages, connections } = NEWSLETTER;
    const wrong = await callTool("bot", "apply_blueprint", { language: "vi", blocks: blocks.slice(1), pages, connections });
    expect(wrong.isError).toBe(true);
    expect((await send("GET", "/preview/bot/")).status).toBe(404);
    expect(await callTool("bot", "apply_blueprint", { blocks: blocks.slice(0, 1) })).toEqual({ text: "ok", isError: false });
    expect((await send("GET", "/preview/bot/")).text).toContain(TITLE);
  });

  it("saves each project in its own database", async () => {
    const saved = (id: number) => ({ deliveries: [{ to: "form.status", data: { ok: true, id } }] });
    expect((await submit("shop", { email: "a@example.com" })).json()).toEqual(saved(1));
    expect((await submit("shop", { email: "b@example.com" })).json()).toEqual(saved(2));
    expect((await submit("cafe", { email: "c@example.com" })).json()).toEqual(saved(1));
  });

  it("rejects wrong and oversized data", async () => {
    expect((await submit("shop", { email: 1 })).status).toBe(400);
    expect((await submit("shop", { email: "a".repeat(200_000) })).status).toBe(413);
  });

  it("runs block code without network access and gives it only the database", async () => {
    const source = `export default class Probe {
      constructor(props, services) { this.services = services; }
      async input() {
        const isBlocked = await fetch("https://example.com").then(() => false, () => true);
        return { result: { ok: isBlocked && Object.keys(this.services).join() === "db" } };
      }
    }`;
    const anything = { type: "object", properties: {} };
    const result = { type: "object", properties: { ok: { type: "boolean" } }, required: ["ok"] };
    const manifest = {
      id: "be.probe@1",
      description: "Test.",
      props: anything,
      ports: { in: { input: anything }, out: { result } },
      permissions: [],
    };
    expect((await send("POST", "/api/blocks", { manifest, source })).status).toBe(201);
    const blueprint = {
      language: "en",
      blocks: [{ id: "form", use: "fe.email-form@2" }, { id: "probe", use: "be.probe@1" }],
      pages: [{ path: "/", blocks: ["form"] }],
      connections: [{ from: "form.submit", to: "probe.input" }, { from: "probe.result", to: "form.status" }],
    };
    expect((await send("PUT", "/api/projects/probe/blueprint", blueprint)).status).toBe(200);
    expect((await submit("probe", { email: "a@example.com" })).json()).toEqual({ deliveries: [{ to: "form.status", data: { ok: true } }] });
  });
});
