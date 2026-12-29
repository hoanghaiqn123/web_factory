import { describe, expect, it } from "vitest";
import { findTypeMismatch } from "../src/ValueType";
import type { ValueType } from "../src";

const object = (properties: Record<string, ValueType>, required: string[] = []): ValueType => ({ type: "object", properties, required });
const string: ValueType = { type: "string" };

describe("findTypeMismatch", () => {
  it.each<[string, ValueType, ValueType]>([
    ["same type", string, string],
    ["integer to number", { type: "integer" }, { type: "number" }],
    ["smaller enum", { type: "string", enum: ["a"] }, { type: "string", enum: ["a", "b"] }],
    ["any object", object({ email: string }), object({})],
    ["extra property", object({ a: string, b: string }, ["a"]), object({ a: string }, ["a"])],
    ["missing optional property", object({}), object({ a: string })],
  ])("accepts %s", (_name, from, to) => {
    expect(findTypeMismatch(from, to)).toBeUndefined();
  });

  it.each<[string, ValueType, ValueType, string]>([
    ["other type", string, { type: "number" }, "value is string but must be number"],
    ["number to integer", { type: "number" }, { type: "integer" }, "value is number but must be integer"],
    ["free text to enum", string, { type: "string", enum: ["a"] }, "value must be one of: a"],
    ["missing required property", object({}), object({ a: string }, ["a"]), "value.a is required but may be missing"],
    ["optional to required", object({ a: string }), object({ a: string }, ["a"]), "value.a is required but may be missing"],
    ["inherited name", object({}), object({ constructor: string }, ["constructor"]), "value.constructor is required but may be missing"],
    [
      "nested item",
      { type: "array", items: object({ a: string }) },
      { type: "array", items: object({ a: { type: "boolean" } }) },
      "value[].a is string but must be boolean",
    ],
  ])("rejects %s", (_name, from, to, message) => {
    expect(findTypeMismatch(from, to)).toBe(message);
  });
});
