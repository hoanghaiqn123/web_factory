import OpenAI from "openai";
import { describe, expect, it } from "vitest";
import { AiErrorMapper } from "../src/providers/AiErrorMapper";
import { DeepSeekProvider } from "../src/providers/DeepSeekProvider";
import { createFakeFetch } from "./FakeFetch";

const REQUEST = {
  model: "deepseek-flash",
  system: "Be brief.",
  messages: [{ role: "user" as const, content: "Hi" }],
  maxOutputTokens: 100,
};

function createAnswer(finishReason: string) {
  return {
    choices: [{ index: 0, finish_reason: finishReason, message: { role: "assistant", content: "Hello" } }],
    usage: { prompt_tokens: 50, completion_tokens: 9, prompt_tokens_details: { cached_tokens: 30 } },
  };
}

function createProvider(status: number, body: unknown) {
  const { fakeFetch, requests } = createFakeFetch(status, body);
  const client = new OpenAI({ apiKey: "test-key", baseURL: "https://api.deepseek.com", fetch: fakeFetch, maxRetries: 0 });
  return { provider: new DeepSeekProvider(client, new AiErrorMapper()), requests };
}

describe("DeepSeekProvider", () => {
  it("returns the text and usage", async () => {
    const { provider, requests } = createProvider(200, createAnswer("stop"));

    expect(await provider.generate(REQUEST)).toMatchObject({
      text: "Hello",
      toolCalls: [],
      stopReason: "completed",
      usage: { inputTokens: 20, cacheReadTokens: 30, cacheWriteTokens: 0, outputTokens: 9 },
    });
    expect(requests[0]?.url).toBe("https://api.deepseek.com/chat/completions");
    expect(requests[0]?.body).toMatchObject({
      max_tokens: 100,
      messages: [{ role: "system", content: "Be brief." }, { role: "user", content: "Hi" }],
    });
  });

  it.each([
    ["length", "max_tokens"],
    ["content_filter", "refused"],
    ["aborted", "other"],
  ])("maps finish reason %s to %s", async (reason, expected) => {
    const { provider } = createProvider(200, createAnswer(reason));
    expect((await provider.generate(REQUEST)).stopReason).toBe(expected);
  });

  it("uses the display name when there is one", async () => {
    const { provider } = createProvider(200, {
      object: "list",
      data: [{ id: "deepseek-flash", object: "model", name: "DeepSeek-V4.1-Flash" }, { id: "deepseek-v4-pro", object: "model" }],
    });
    expect(await provider.listModels()).toEqual([
      { id: "deepseek-flash", name: "DeepSeek-V4.1-Flash" },
      { id: "deepseek-v4-pro", name: "deepseek-v4-pro" },
    ]);
  });

  it("reports an empty balance", async () => {
    const { provider } = createProvider(402, { error: { message: "Insufficient Balance" } });
    await expect(provider.generate(REQUEST)).rejects.toMatchObject({ code: "ai_billing" });
  });
});
