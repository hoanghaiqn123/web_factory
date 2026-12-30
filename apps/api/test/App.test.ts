import { describe, expect, it } from "vitest";
import app from "../src/index";

const DEVELOPMENT = { ENVIRONMENT: "development" };

function post(body: string, env: object = DEVELOPMENT) {
  return app.request("/api/ai/generate", { method: "POST", body }, env);
}

describe("local origin", () => {
  it.each(["https://example.com", "null", "http://localhost.example.com"])("rejects a request from %s", async (origin) => {
    for (const path of ["/api/ai/models", "/mcp/shop"]) {
      expect((await app.request(path, { headers: { origin } }, DEVELOPMENT)).status).toBe(403);
    }
  });

  it("accepts the web app", async () => {
    const response = await app.request("/api/ai/models", { headers: { origin: "http://localhost:5173" } }, DEVELOPMENT);
    expect(response.status).toBe(200);
  });
});

describe("AI API", () => {
  it("returns no providers when no key is set", async () => {
    const response = await app.request("/api/ai/models", {}, { ...DEVELOPMENT, OPENAI_API_KEY: "" });
    expect(await response.json()).toEqual({ providers: [] });
  });

  it("is closed outside development, even with keys", async () => {
    const env = { ENVIRONMENT: "production", ANTHROPIC_API_KEY: "test-key" };
    expect((await app.request("/api/ai/models", {}, env)).status).toBe(403);
    expect((await post("{}", env)).status).toBe(403);
  });

  it.each([
    "not json",
    "{}",
    '{"provider":"other","model":"m","messages":[{"role":"user","content":"Hi"}]}',
    '{"provider":"claude","model":"m","effort":"huge","messages":[{"role":"user","content":"Hi"}]}',
  ])(
    "rejects invalid input: %s",
    async (body) => {
      const response = await post(body);
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({ error: { code: "invalid_request" } });
    },
  );

  it("explains that the provider has no key", async () => {
    const response = await post('{"provider":"claude","model":"m","messages":[{"role":"user","content":"Hi"}]}');
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ error: { code: "ai_not_configured" } });
  });
});
