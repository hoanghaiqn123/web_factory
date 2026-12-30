import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { getContrast, parseStyle } from "@web-factory/schema";
import type { Style } from "@web-factory/schema";
import { describe, expect, it } from "vitest";
import { createTheme } from "../src/createTheme";

const SEEDS = join(import.meta.dirname, "../seeds");
const files = readdirSync(SEEDS);

describe.each(files)("%s", (file) => {
  const input: unknown = JSON.parse(readFileSync(join(SEEDS, file), "utf8"));
  const style = input as Style;

  it("is a valid style named after its file", () => {
    expect(parseStyle(input)).toMatchObject({ ok: true });
    expect(`${style.id}.json`).toBe(file);
  });

  it("gives a theme with its own accent and text that can be read", () => {
    const tokens = createTheme(style).tokens as Record<string, string>;
    const read = (name: string) => tokens[name] ?? "";
    expect(read("--color-accent")).toBe(style.colors.accent);
    expect(read("--border-width")).not.toBe("0px");
    expect(getContrast(read("--color-on-accent"), read("--color-accent"))).toBeGreaterThanOrEqual(4.5);
    for (const text of ["--color-text-primary", "--color-text-secondary", "--color-text-accent"]) {
      for (const background of ["--color-background-body", "--color-background-surface"]) {
        expect(getContrast(read(text), read(background)), `${text} on ${background}`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
});
