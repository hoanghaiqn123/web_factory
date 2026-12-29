import { describe, expect, it } from "vitest";
import { listChoices, resolveChoice } from "../src/lib/model-choice";

const CHOICES = listChoices([
  { id: "claude", name: "Claude", models: [{ id: "a", name: "A" }] },
  { id: "openai", name: "OpenAI", models: [], error: "Sai key" },
  { id: "deepseek", name: "DeepSeek", models: [{ id: "b", name: "B" }] },
]);

describe("resolveChoice", () => {
  it("keeps a saved model that is still available", () => {
    expect(resolveChoice({ provider: "deepseek", model: "b" }, CHOICES)).toEqual({ provider: "deepseek", model: "b" });
  });

  it("uses the first model when nothing is saved or the saved one is gone", () => {
    const first = { provider: "claude", model: "a" };
    expect(resolveChoice(null, CHOICES)).toEqual(first);
    expect(resolveChoice({ provider: "openai", model: "a" }, CHOICES)).toEqual(first);
  });

  it("has no choice when there are no models", () => {
    expect(resolveChoice(null, [])).toBeUndefined();
  });
});
