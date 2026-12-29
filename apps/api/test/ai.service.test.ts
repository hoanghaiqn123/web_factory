import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "../src/errors/app.error";
import { AiService } from "../src/services/ai.service";
import { FakeAiProvider } from "./fake-ai.provider";

const REQUEST = { model: "m", messages: [{ role: "user" as const, content: "Hi" }], maxOutputTokens: 10 };

describe("AiService", () => {
  beforeEach(() => {
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });
  afterEach(() => vi.restoreAllMocks());

  it("sends the request to the chosen provider", async () => {
    const service = new AiService([new FakeAiProvider("claude"), new FakeAiProvider("deepseek")]);
    expect((await service.generate("deepseek", REQUEST)).text).toBe("deepseek:m");
  });

  it("rejects a provider without a key", async () => {
    const service = new AiService([new FakeAiProvider("claude")]);
    await expect(service.generate("openai", REQUEST)).rejects.toMatchObject({ code: "ai_not_configured", status: 400 });
  });

  it("still lists the other providers when one fails", async () => {
    const service = new AiService([
      new FakeAiProvider("claude", new AppError("ai_auth", 502, "Sai key")),
      new FakeAiProvider("openai", new Error("internal detail")),
      new FakeAiProvider("deepseek"),
    ]);
    expect(await service.listModels()).toEqual([
      { id: "claude", name: "claude", models: [], error: "Sai key" },
      { id: "openai", name: "openai", models: [], error: "Lỗi không xác định." },
      { id: "deepseek", name: "deepseek", models: [{ id: "deepseek-model", name: "Model" }] },
    ]);
  });
});
