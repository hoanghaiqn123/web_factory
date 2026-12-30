import type { Style } from "@web-factory/schema";
import type { CSSProperties } from "react";

/** What lies behind the blocks: the page color and the pattern of the style. */
export function createBackdrop({ pattern, colors, border }: Style): CSSProperties {
  const line = `color-mix(in srgb, ${colors.text} ${border > 1 ? 12 : 7}%, transparent)`;
  const glow = (share: number) => `color-mix(in srgb, ${colors.accent} ${share}%, transparent)`;
  const base = { backgroundColor: colors.background };
  switch (pattern) {
    case "grid":
      return {
        ...base,
        backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`,
        backgroundSize: "40px 40px",
      };
    case "dots":
      return { ...base, backgroundImage: `radial-gradient(${line} 2px, transparent 2px)`, backgroundSize: "24px 24px" };
    case "lines":
      return { ...base, backgroundImage: `repeating-linear-gradient(135deg, ${line} 0 1px, transparent 1px 14px)` };
    case "aurora":
      return {
        ...base,
        backgroundImage: `radial-gradient(60rem 36rem at 10% -5%, ${glow(38)}, transparent 70%), radial-gradient(48rem 32rem at 100% 30%, ${glow(22)}, transparent 70%)`,
        backgroundRepeat: "no-repeat",
      };
    case "none":
      return base;
  }
}
