import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import { AiErrorMapper } from "../src/providers/AiErrorMapper";
import { ClaudeProvider } from "../src/providers/ClaudeProvider";
import { createFakeFetch } from "./FakeFetch";

const REQUEST = {
  model: "claude-opus-5-6",
  system: "Be brief.",
  messages: [{ role: "user" as const, content: "Hi" }],
  maxOutputTokens: 100,
};

function createProvider(status: number, body: unknown, contentType?: string) {
  const { fakeFetch, requests } = createFakeFetch(status, body, contentType);
  const client = new Anthropic({ apiKey: "test-key", fetch: fakeFetch, maxRetries: 0 });
  return { provider: new ClaudeProvider(client, new AiErrorMapper()), requests };
}

function createStream(stopReason: string): string {
  const events = [
    {
      type: "message_start",
      message: {
        id: "msg_1", type: "message", role: "assistant", model: REQUEST.model, content: [],
        stop_reason: null, stop_sequence: null,
        usage: { input_tokens: 5, cache_read_input_tokens: 40, cache_creation_input_tokens: 7, output_tokens: 1 },
      },
    },
    { type: "content_block_start", index: 0, content_block: { type: "text", text: "" } },
    { type: "content_block_delta", index: 0, delta: { type: "text_delta", text: "Hel" } },
    { type: "content_block_delta", index: 0, delta: { type: "text_delta", text: "lo" } },
    { type: "content_block_stop", index: 0 },
    { type: "message_delta", delta: { stop_reason: stopReason, stop_sequence: null }, usage: { output_tokens: 9 } },
    { type: "message_stop" },
  ];
  return events.map((event) => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`).join("");
}

describe("ClaudeProvider", () => {
  it("returns the text and usage of a streamed answer", async () => {
    const { provider, requests } = createProvider(200, createStream("end_turn"), "text/event-stream");

    expect(await provider.generate(REQUEST)).toMatchObject({
      text: "Hello",
      toolCalls: [],
      stopReason: "completed",
      usage: { inputTokens: 5, cacheReadTokens: 40, cacheWriteTokens: 7, outputTokens: 9 },
    });
    expect(requests[0]?.headers.get("authorization")).toBe("Bearer test-key");
    expect(requests[0]?.body).toMatchObject({
      model: REQUEST.model,
      max_tokens: 100,
      system: [{ type: "text", text: "Be brief.", cache_control: { type: "ephemeral" } }],
    });
  });

  it.each([
    ["max_tokens", "max_tokens"],
    ["refusal", "refused"],
    ["pause_turn", "other"],
  ])("maps stop reason %s to %s", async (reason, expected) => {
    const { provider } = createProvider(200, createStream(reason), "text/event-stream");
    expect((await provider.generate(REQUEST)).stopReason).toBe(expected);
  });

  it("lists models with their display names", async () => {
    const { provider } = createProvider(200, {
      data: [{ type: "model", id: "claude-opus-5-6", display_name: "Claude Opus 5.6", created_at: "2026-01-01T00:00:00Z" }],
      has_more: false, first_id: null, last_id: null,
    });
    expect(await provider.listModels()).toEqual([{ id: "claude-opus-5-6", name: "Claude Opus 5.6" }]);
  });

  it("reports a wrong key", async () => {
    const { provider } = createProvider(401, { type: "error", error: { type: "authentication_error", message: "bad" } });
    await expect(provider.listModels()).rejects.toMatchObject({ code: "ai_auth", status: 502 });
    await expect(provider.generate(REQUEST)).rejects.toMatchObject({ code: "ai_auth" });
  });
});
