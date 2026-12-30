import type { FontId } from "@web-factory/schema";

const SANS = '"Helvetica Neue", Arial, sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';

/** The names are those of the Fontsource packages. The fallbacks are common fonts that have the letters of Vietnamese. */
export const FONTS: Record<FontId, { family: string; fallbacks: string }> = {
  "be-vietnam-pro": { family: "Be Vietnam Pro", fallbacks: SANS },
  inter: { family: "Inter Variable", fallbacks: SANS },
  "space-grotesk": { family: "Space Grotesk Variable", fallbacks: SANS },
  "bricolage-grotesque": { family: "Bricolage Grotesque Variable", fallbacks: SANS },
  oswald: { family: "Oswald Variable", fallbacks: SANS },
  nunito: { family: "Nunito Variable", fallbacks: SANS },
  "baloo-2": { family: "Baloo 2 Variable", fallbacks: SANS },
  "playfair-display": { family: "Playfair Display Variable", fallbacks: SERIF },
  "cormorant-garamond": { family: "Cormorant Garamond Variable", fallbacks: SERIF },
  lora: { family: "Lora Variable", fallbacks: SERIF },
  "jetbrains-mono": { family: "JetBrains Mono Variable", fallbacks: "Menlo, Consolas, monospace" },
};
