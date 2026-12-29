import OpenAI from "openai";
import { describe, expect, it } from "vitest";
import { AiErrorMapper } from "../src/providers/AiErrorMapper";
import { OpenAiProvider } from "../src/providers/OpenAiProvider";
import { createFakeFetch } from "./FakeFetch";

const REQUEST = {
  model: "gpt-6.3-astra",
  system: "Be brief.",
  messages: [{ role: "user" as const, content: "Hi" }],
  maxOutputTokens: 100,
};

const ANSWER = {
  id: "resp_1", object: "response", status: "completed", incomplete_details: null,
  output: [{ type: "message", role: "assistant", content: [{ type: "output_text", text: "Hello", annotations: [] }] }],
  usage: { input_tokens: 50, input_tokens_details: { cached_tokens: 30, cache_write_tokens: 5 }, output_tokens: 9 },
};

function createProvider(status: number, body: unknown) {
  const { fakeFetch, requests } = createFakeFetch(status, body);
  const client = new OpenAI({ apiKey: "test-key", fetch: fakeFetch, maxRetries: 0 });
  return { provider: new OpenAiProvider(client, new AiErrorMapper()), requests };
}

describe("OpenAiProvider", () => {
  it("returns the text and does not count cached tokens twice", async () => {
    const { provider, requests } = createProvider(200, ANSWER);

    expect(await provider.generate(REQUEST)).toMatchObject({
      text: "Hello",
      toolCalls: [],
      stopReason: "completed",
      usage: { inputTokens: 15, cacheReadTokens: 30, cacheWriteTokens: 5, outputTokens: 9 },
    });
    expect(requests[0]?.url).toBe("https://api.openai.com/v1/responses");
    expect(requests[0]?.headers.get("authorization")).toBe("Bearer test-key");
    expect(requests[0]?.body).toMatchObject({ instructions: "Be brief.", max_output_tokens: 100, store: false });
  });

  it("reports a cut-off answer", async () => {
    const { provider } = createProvider(200, {
      ...ANSWER, status: "incomplete", incomplete_details: { reason: "max_output_tokens" },
    });
    expect((await provider.generate(REQUEST)).stopReason).toBe("max_tokens");
  });

  it("reports a refusal", async () => {
    const { provider } = createProvider(200, {
      ...ANSWER, output: [{ type: "message", role: "assistant", content: [{ type: "refusal", refusal: "No" }] }],
    });
    expect((await provider.generate(REQUEST)).stopReason).toBe("refused");
  });

  it("lists only text models, newest first", async () => {
    const ids = [
      "gpt-5.4-mini", "gpt-6.3-astra", "gpt-6.3-astra-2026-12-01", "gpt-image-2.6-flare", "gpt-live-1.2",
      "gpt-audio-1.5", "gpt-4o", "text-embedding-3-small", "gpt-5-search-api",
    ];
    const { provider } = createProvider(200, {
      object: "list", data: ids.map((id, created) => ({ id, created, object: "model", owned_by: "openai" })),
    });
    expect((await provider.listModels()).map(({ id }) => id)).toEqual(["gpt-6.3-astra", "gpt-5.4-mini"]);
  });

  it("reports a rate limit", async () => {
    const { provider } = createProvider(429, { error: { message: "slow down" } });
    await expect(provider.generate(REQUEST)).rejects.toMatchObject({ code: "ai_rate_limit", status: 429 });
  });
});
