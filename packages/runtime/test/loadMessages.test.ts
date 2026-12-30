import { expect, it, vi } from "vitest";
import { loadMessages } from "../src/frontend/loadMessages";

it("loads the texts of the language, and falls back to English", async () => {
  const load = vi.fn(async (language: string) => {
    if (language !== "vi") throw new Error("404");
    return { default: { required: "Bắt buộc" } };
  });
  expect(await loadMessages("vi", load)).toEqual({ vi: { required: "Bắt buộc" } });
  expect(await loadMessages("xx", load)).toEqual({});
  expect(await loadMessages("en", load)).toEqual({});
  expect(load).toHaveBeenCalledTimes(2);
});
