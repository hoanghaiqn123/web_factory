import type { Style } from "@web-factory/schema";
import type { CSSProperties, ReactNode } from "react";
import { getBlockName } from "../lib/wireframe";

type Look = Pick<Style, "colors" | "radius" | "border">;
type SketchProps = { look: Look };

/** A plain drawing of a block. It only shows the shape, because the block is not assembled yet. */
export function BlockSketch({ use, look }: { use: string; look: Look }) {
  const Drawing = DRAWINGS[getBlockName(use)] ?? TextDrawing;
  return (
    <div aria-hidden style={{ padding: 16, background: look.colors.background, color: look.colors.text }}>
      <Drawing look={look} />
    </div>
  );
}

const DRAWINGS: Record<string, (props: SketchProps) => ReactNode> = {
  "nav-bar": ({ look }) => (
    <Row justify="space-between">
      <Line width={70} height={10} />
      <Row>
        <Line width={32} />
        <Line width={32} />
        <Line width={32} color={look.colors.accent} />
      </Row>
    </Row>
  ),
  hero: ({ look }) => (
    <Column align="center" style={{ padding: "22px 0", background: look.colors.surface, borderRadius: look.radius * 4 }}>
      <Line width="55%" height={18} />
      <Line width="38%" />
    </Column>
  ),
  "text-section": TextDrawing,
  "feature-grid": ({ look }) => <Cards look={look} count={3} />,
  pricing: ({ look }) => <Cards look={look} count={3} hasButton />,
  "image-gallery": ({ look }) => (
    <Row>
      {[0, 1, 2, 3].map((key) => (
        <svg key={key} viewBox="0 0 60 44" style={{ flex: 1, minWidth: 0, ...toBox(look), padding: 0 }}>
          <circle cx="44" cy="13" r="5" fill={look.colors.accent} />
          <path d="M0 44 20 20l14 14 8-8 18 18Z" fill="currentColor" opacity={0.25} />
        </svg>
      ))}
    </Row>
  ),
  "info-list": ({ look }) => (
    <Column>
      {["34%", "46%", "28%"].map((width) => (
        <Row key={width} style={{ paddingBottom: 8, borderBottom: `1px solid ${fade(look.colors.text)}` }}>
          <Line width="22%" />
          <Line width={width} opacity={0.6} />
        </Row>
      ))}
    </Column>
  ),
  faq: ({ look }) => (
    <Column>
      {["58%", "44%", "50%"].map((width) => (
        <Row key={width} justify="space-between" style={toBox(look)}>
          <Line width={width} />
          <span style={{ lineHeight: 0.6, color: look.colors.accent }}>+</span>
        </Row>
      ))}
    </Column>
  ),
  location: ({ look }) => (
    <Row style={toBox(look)}>
      <svg viewBox="0 0 24 24" width={26} fill={look.colors.accent}>
        <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z" />
      </svg>
      <Column style={{ flex: 1 }}>
        <Line width="50%" />
        <Line width="30%" />
      </Column>
      <Pill look={look} />
    </Row>
  ),
  "email-form": ({ look }) => (
    <Row style={{ alignItems: "stretch" }}>
      <div style={{ ...toBox(look), flex: 1 }}>
        <Line width="30%" />
      </div>
      <Pill look={look} />
    </Row>
  ),
  form: ({ look }) => (
    <Column>
      <div style={toBox(look)}>
        <Line width="24%" />
      </div>
      <div style={toBox(look)}>
        <Line width="32%" />
      </div>
      <div style={{ ...toBox(look), height: 34 }}>
        <Line width="20%" />
      </div>
      <Pill look={look} />
    </Column>
  ),
  "data-table": ({ look }) => (
    <Column style={{ ...toBox(look), gap: 10 }}>
      {[0.8, 0.35, 0.35, 0.35].map((opacity, index) => (
        <Row key={index}>
          {["20%", "45%", "15%"].map((width) => (
            <Line key={width} width={width} opacity={opacity} />
          ))}
        </Row>
      ))}
    </Column>
  ),
  footer: () => (
    <Row justify="center">
      <Line width="30%" />
      <Line width={32} />
    </Row>
  ),
};

function TextDrawing() {
  return (
    <Column>
      <Line width="36%" height={13} />
      <Line width="92%" />
      <Line width="84%" />
      <Line width="60%" />
    </Column>
  );
}

function Cards({ look, count, hasButton = false }: SketchProps & { count: number; hasButton?: boolean }) {
  return (
    <Row style={{ alignItems: "stretch" }}>
      {Array.from({ length: count }, (_, index) => (
        <Column key={index} style={{ ...toBox(look), flex: 1, minWidth: 0 }}>
          <Line width="60%" height={10} />
          <Line width="90%" />
          <Line width="75%" />
          {hasButton && <Pill look={look} />}
        </Column>
      ))}
    </Row>
  );
}

type LineProps = { width: number | string; height?: number; color?: string; opacity?: number };

function Line({ width, height = 7, color = "currentColor", opacity = height > 7 || color !== "currentColor" ? 0.8 : 0.35 }: LineProps) {
  return <span style={{ display: "block", width, height, maxWidth: "100%", background: color, opacity, borderRadius: 2 }} />;
}

function Pill({ look }: SketchProps) {
  return <span style={{ width: 64, minHeight: 22, flexShrink: 0, background: look.colors.accent, borderRadius: look.radius * 4 }} />;
}

type StackProps = { children: ReactNode; style?: CSSProperties; justify?: string; align?: string };

function Row({ children, style, justify }: StackProps) {
  return <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: justify, ...style }}>{children}</div>;
}

function Column({ children, style, align }: StackProps) {
  return <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: align, ...style }}>{children}</div>;
}

function toBox({ colors, radius, border }: Look): CSSProperties {
  const color = border > 1 ? colors.text : fade(colors.text);
  return { padding: 10, background: colors.surface, border: `${Math.max(border, 1)}px solid ${color}`, borderRadius: radius * 4 };
}

function fade(color: string): string {
  return `color-mix(in srgb, ${color} 25%, transparent)`;
}
