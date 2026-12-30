import { defineTheme } from "@astryxdesign/core/theme";
import type { ComponentStyleMap, DefinedTheme } from "@astryxdesign/core/theme";
import { getContrast, mixColors } from "@web-factory/schema";
import type { Style } from "@web-factory/schema";
import { FONTS } from "./fonts";

const MIN_TEXT_CONTRAST = 4.5;
const BASE_TEXT_SIZE = 16;
/** Input fields use the same border width as cards, and nobody finds a field without a border. */
const MIN_FIELD_BORDER = 1;

const alpha = (color: string, share: number) => `color-mix(in srgb, ${color} ${share * 100}%, transparent)`;

/** Works out a full Astryx theme from the few choices of a style, without changing the colors it chose. */
export function createTheme(style: Style): DefinedTheme {
  const { fonts, headingWeight, typeRatio, radius, motion } = style;
  const weight = String(headingWeight);
  return defineTheme({
    name: `style-${style.id}`,
    typography: {
      scale: { base: BASE_TEXT_SIZE, ratio: typeRatio },
      body: FONTS[fonts.body],
      heading: { ...FONTS[fonts.heading], weights: { 1: weight, 2: weight, 3: weight, 4: weight } },
    },
    radius: { base: 4, multiplier: radius },
    motion: { character: motion },
    tokens: { ...createColors(style), ...createShadows(style), "--border-width": `${Math.max(MIN_FIELD_BORDER, style.border)}px` },
    components: createComponents(style),
  });
}

function createComponents({ border, shadow, colors }: Style): ComponentStyleMap {
  return {
    ...(border === 0 && { card: { base: { borderWidth: "0" } } }),
    ...(shadow === "hard" && { button: { base: { border: `${border}px solid ${colors.text}`, boxShadow: "var(--shadow-low)" } } }),
  };
}

function createColors({ colors, border }: Style): Record<`--${string}`, string> {
  const { background, surface, text, accent } = colors;
  const secondary = makeReadable(mixColors(text, background, 0.3), text, [background, surface]);
  const accentText = makeReadable(accent, text, [background, surface]);
  const disabled = mixColors(text, background, 0.55);
  const line = mixColors(background, text, 0.18);
  return {
    "--color-accent": accent,
    "--color-accent-muted": alpha(accent, 0.18),
    "--color-on-accent": pickReadable(accent, [surface, background, text, "#ffffff", "#000000"]),
    "--color-neutral": alpha(text, 0.1),
    "--color-background-body": background,
    "--color-background-surface": surface,
    "--color-background-card": surface,
    "--color-background-popover": surface,
    "--color-background-muted": alpha(text, 0.06),
    "--color-background-inverted": text,
    "--color-text-primary": text,
    "--color-text-secondary": secondary,
    "--color-text-disabled": disabled,
    "--color-text-accent": accentText,
    "--color-icon-primary": text,
    "--color-icon-secondary": secondary,
    "--color-icon-disabled": disabled,
    "--color-icon-accent": accentText,
    // A thick border is part of the drawing, so it is as dark as the text.
    "--color-border": border > 1 ? colors.text : line,
    "--color-border-emphasized": mixColors(background, text, 0.35),
    "--color-border-control": border > 1 ? colors.text : mixColors(background, text, 0.55),
    "--color-skeleton": line,
    "--color-track": line,
  };
}

function createShadows({ shadow, colors }: Style): Record<`--${string}`, string> {
  const build = (low: string, medium: string, high: string) => ({ "--shadow-low": low, "--shadow-med": medium, "--shadow-high": high });
  switch (shadow) {
    case "soft":
      return build(
        `0 2px 10px ${alpha(colors.text, 0.08)}`,
        `0 8px 28px ${alpha(colors.text, 0.12)}`,
        `0 16px 48px ${alpha(colors.text, 0.18)}`,
      );
    case "hard":
      return build(`3px 3px 0 ${colors.text}`, `5px 5px 0 ${colors.text}`, `8px 8px 0 ${colors.text}`);
    case "glow":
      return build(
        `0 0 12px ${alpha(colors.accent, 0.25)}`,
        `0 0 24px ${alpha(colors.accent, 0.35)}`,
        `0 0 48px ${alpha(colors.accent, 0.45)}`,
      );
    case "none":
      return build("0 0 0 transparent", "0 0 0 transparent", "0 0 0 transparent");
  }
}

/** Moves a color towards the text color until it can be read on every one of the backgrounds. */
function makeReadable(color: string, text: string, backgrounds: string[]): string {
  const steps = Array.from({ length: 11 }, (_, step) => mixColors(color, text, step / 10));
  return steps.find((step) => backgrounds.every((background) => getContrast(step, background) >= MIN_TEXT_CONTRAST)) ?? text;
}

/** Prefers a color of the style itself. Black or white can always be read. */
function pickReadable(background: string, candidates: string[]): string {
  return candidates.find((color) => getContrast(color, background) >= MIN_TEXT_CONTRAST) ?? "#000000";
}
