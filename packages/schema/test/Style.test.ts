import { expect, it } from "vitest";
import { getContrast, mixColors, parseStyle } from "../src";

const STYLE = {
  id: "plain",
  name: "Plain",
  description: "Black on white.",
  scheme: "light",
  colors: { background: "#ffffff", surface: "#ffffff", text: "#111111", accent: "#0055cc" },
  fonts: { heading: "inter", body: "inter" },
  headingWeight: 600,
  typeRatio: 1.25,
  radius: 1,
  border: 1,
  shadow: "none",
  pattern: "none",
  motion: "standard",
};

it("measures and mixes colors", () => {
  expect(getContrast("#000000", "#ffffff")).toBeCloseTo(21);
  expect(getContrast("#777777", "#777777")).toBe(1);
  expect(mixColors("#000000", "#ffffff", 0.5)).toBe("#808080");
});

it("accepts a style that can be read", () => {
  expect(parseStyle(STYLE)).toEqual({ ok: true, value: STYLE });
});

it("reports colors that are too close to each other", () => {
  const result = parseStyle({ ...STYLE, colors: { ...STYLE.colors, text: "#999999", accent: "#ffee88" } });
  expect(result.ok ? [] : result.errors.map(({ path }) => path)).toEqual(["colors.text", "colors.text", "colors.accent", "colors.accent"]);
});

it("reports values that are not in the format", () => {
  const result = parseStyle({ ...STYLE, fonts: { heading: "comic-sans", body: "inter" }, colors: { ...STYLE.colors, text: "red" } });
  expect(result.ok ? [] : result.errors.map(({ path }) => path).sort()).toEqual(["colors.text", "fonts.heading"]);
});
