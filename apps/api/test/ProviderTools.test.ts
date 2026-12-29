import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { describe, expect, it } from "vitest";
import type { AiRequest } from "../src/models/Ai";
import { AiErrorMapper } from "../src/providers/AiErrorMapper";
import { ClaudeProvider } from "../src/providers/ClaudeProvider";
import { DeepSeekProvider } from "../src/providers/DeepSeekProvider";
import { OpenAiProvider } from "../src/providers/OpenAiProvider";
import { createFakeFetch } from "./FakeFetch";

const SCHEMA = { type: "object", properties: {} };
const createRequest = (turn: unknown): AiRequest => ({
  model: "claude-opus-5-6",
  maxOutputTokens: 100,
  effort: "low",
  tools: [{ name: "find", description: "Finds.", inputSchema: SCHEMA }],
  messages: [
    { role: "user", content: "Hi" },
    { role: "assistant", turn },
    { role: "tool", results: [{ callId: "c1", text: "none", isError: true }] },
  ],
});
const CALLS = [{ id: "c1", name: "find", input: { q: "a" } }];
const options = { apiKey: "test-key", maxRetries: 0 };

describe("tool calls", () => {
  it("work with Claude", async () => {
    const content = [
      { type: "thinking", thinking: "", signature: "signed" },
      { type: "tool_use", id: "c1", name: "find", input: { q: "a" } },
    ];
    const usage = { input_tokens: 1, output_tokens: 1 };
    const events = [
      { type: "message_start", message: { type: "message", role: "assistant", content: [], stop_reason: null, usage } },
      ...content.flatMap((block, index) => [
        { type: "content_block_start", index, content_block: block.type === "tool_use" ? { ...block, input: {} } : block },
        ...(block.input
          ? [{ type: "content_block_delta", index, delta: { type: "input_json_delta", partial_json: JSON.stringify(block.input) } }]
          : []),
        { type: "content_block_stop", index },
      ]),
      { type: "message_delta", delta: { stop_reason: "tool_use", stop_sequence: null }, usage },
      { type: "message_stop" },
    ];
    const stream = events.map((event) => `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`).join("");
    const { fakeFetch, requests } = createFakeFetch(200, stream, "text/event-stream");
    const provider = new ClaudeProvider(new Anthropic({ ...options, fetch: fakeFetch }), new AiErrorMapper());

    expect(await provider.generate(createRequest(content))).toMatchObject({ stopReason: "tool_use", toolCalls: CALLS, turn: content });
    expect(requests[0]?.body).toMatchObject({
      output_config: { effort: "low" },
      tools: [{ name: "find", input_schema: SCHEMA }],
      messages: [
        { role: "user", content: "Hi" },
        { role: "assistant", content },
        { role: "user", content: [{ type: "tool_result", tool_use_id: "c1", content: "none", is_error: true }] },
      ],
    });
    await provider.generate({ ...createRequest(content), model: "claude-haiku-4-5" });
    expect(requests[1]?.body).not.toHaveProperty("output_config");
  });

  it("work with OpenAI", async () => {
    const output = [
      { type: "reasoning", id: "r1", summary: [], encrypted_content: "secret" },
      { type: "function_call", id: "f1", call_id: "c1", name: "find", arguments: '{"q":"a"}' },
    ];
    const { fakeFetch, requests } = createFakeFetch(200, { object: "response", status: "completed", output });
    const provider = new OpenAiProvider(new OpenAI({ ...options, fetch: fakeFetch }), new AiErrorMapper());

    expect(await provider.generate(createRequest(output))).toMatchObject({ stopReason: "tool_use", toolCalls: CALLS, turn: output });
    expect(requests[0]?.body).toMatchObject({
      reasoning: { effort: "low" },
      include: ["reasoning.encrypted_content"],
      tools: [{ type: "function", name: "find", parameters: SCHEMA }],
      input: [{ role: "user", content: "Hi" }, ...output, { type: "function_call_output", call_id: "c1", output: "none" }],
    });
  });

  it("work with DeepSeek, also when the arguments are broken JSON", async () => {
    const message = {
      role: "assistant",
      content: "",
      reasoning_content: "Hmm",
      tool_calls: [
        { id: "c1", type: "function", function: { name: "find", arguments: '{"q":"a"}' } },
        { id: "c2", type: "function", function: { name: "find", arguments: '{"q":' } },
      ],
    };
    const { fakeFetch, requests } = createFakeFetch(200, { choices: [{ index: 0, finish_reason: "tool_calls", message }] });
    const provider = new DeepSeekProvider(new OpenAI({ ...options, fetch: fakeFetch }), new AiErrorMapper());

    expect(await provider.generate(createRequest(message))).toMatchObject({
      stopReason: "tool_use",
      toolCalls: [...CALLS, { id: "c2", input: '{"q":' }],
    });
    expect(requests[0]?.body).toMatchObject({
      reasoning_effort: "low",
      tools: [{ type: "function", function: { name: "find", parameters: SCHEMA } }],
      messages: [{ role: "user" }, message, { role: "tool", tool_call_id: "c1", content: "none" }],
    });
  });
});
