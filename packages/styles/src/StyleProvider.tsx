import { Theme } from "@astryxdesign/core/theme";
import type { Style } from "@web-factory/schema";
import { useMemo } from "react";
import type { ReactNode } from "react";
import { createBackdrop } from "./createBackdrop";
import { createTheme } from "./createTheme";

type StyleProviderProps = { style: Style; minHeight?: string; children: ReactNode };

/** Gives everything inside it the look of a style. */
export function StyleProvider({ style, minHeight = "auto", children }: StyleProviderProps) {
  const theme = useMemo(() => createTheme(style), [style]);
  return (
    <Theme theme={theme} mode={style.scheme}>
      <div style={{ ...createBackdrop(style), color: style.colors.text, minHeight }}>{children}</div>
    </Theme>
  );
}
