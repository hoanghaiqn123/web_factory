import { z } from "zod";
import { getContrast } from "./Color";
import { toSchemaErrors } from "./SchemaError";
import type { CheckResult, SchemaError } from "./SchemaError";

/** Every font has the letters of Vietnamese. */
export const FONT_IDS = [
  "be-vietnam-pro",
  "inter",
  "space-grotesk",
  "bricolage-grotesque",
  "oswald",
  "nunito",
  "baloo-2",
  "playfair-display",
  "cormorant-garamond",
  "lora",
  "jetbrains-mono",
] as const;
export type FontId = (typeof FONT_IDS)[number];

const MIN_TEXT_CONTRAST = 4.5;
/** Buttons only have to stand out from the page, because their label has its own color. */
const MIN_SHAPE_CONTRAST = 3;

export const styleIdSchema = z.string().regex(/^[a-z][a-z0-9-]{1,40}$/, 'Style id must look like "soft-retro"');
const colorSchema = z.string().regex(/^#[0-9a-f]{6}$/i, 'Color must look like "#1f2937"');

/** The look of a whole site. Small on purpose: code works out the many theme values from it. */
export const styleSchema = z.strictObject({
  id: styleIdSchema,
  /** Shown to people. */
  name: z.string().min(1).max(40),
  /** Read by the agent that picks a style, so it is short and in English. */
  description: z.string().min(1).max(160),
  scheme: z.enum(["light", "dark"]),
  colors: z.strictObject({ background: colorSchema, surface: colorSchema, text: colorSchema, accent: colorSchema }),
  fonts: z.strictObject({ heading: z.enum(FONT_IDS), body: z.enum(FONT_IDS) }),
  headingWeight: z.union([z.literal(400), z.literal(500), z.literal(600), z.literal(700)]),
  /** How much bigger each heading level is than the one below it. */
  typeRatio: z.number().min(1.1).max(1.5),
  /** 0 is square, 1 is slightly round and 4 is very round. */
  radius: z.number().min(0).max(4),
  /** Border width of cards and fields, in pixels. Above 1, borders are as dark as the text. */
  border: z.number().int().min(0).max(4),
  shadow: z.enum(["none", "soft", "hard", "glow"]),
  pattern: z.enum(["none", "grid", "dots", "lines", "aurora"]),
  motion: z.enum(["crisp", "standard", "expressive"]),
});
export type Style = z.infer<typeof styleSchema>;

export function parseStyle(input: unknown): CheckResult<Style> {
  const result = styleSchema.safeParse(input);
  if (!result.success) return { ok: false, errors: toSchemaErrors(result.error) };
  const errors = findContrastErrors(result.data);
  return errors.length > 0 ? { ok: false, errors } : { ok: true, value: result.data };
}

function findContrastErrors({ colors }: Style): SchemaError[] {
  const pairs = [
    ["text", "background", MIN_TEXT_CONTRAST],
    ["text", "surface", MIN_TEXT_CONTRAST],
    ["accent", "background", MIN_SHAPE_CONTRAST],
    ["accent", "surface", MIN_SHAPE_CONTRAST],
  ] as const;
  return pairs.flatMap(([front, back, minimum]) => {
    const contrast = getContrast(colors[front], colors[back]);
    if (contrast >= minimum) return [];
    return [{ path: `colors.${front}`, message: `Contrast with ${back} is ${contrast.toFixed(1)}, but it needs at least ${minimum}` }];
  });
}
