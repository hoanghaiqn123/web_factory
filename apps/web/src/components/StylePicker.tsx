import type { Style } from "@web-factory/schema";
import { StyleProvider } from "@web-factory/styles";

type StylePickerProps = { styles: Style[]; selectedId: string | undefined; isDisabled: boolean; onSelect: (id: string) => void };

export function StylePicker({ styles, selectedId, isDisabled, onSelect }: StylePickerProps) {
  return (
    <div role="group" aria-label="Phong cách" style={{ display: "grid", gap: 12, padding: 12, gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))" }}>
      {styles.map((style) => (
        <button
          key={style.id}
          type="button"
          aria-pressed={style.id === selectedId}
          disabled={isDisabled}
          onClick={() => onSelect(style.id)}
          style={{
            padding: 0,
            border: "none",
            background: "none",
            font: "inherit",
            textAlign: "start",
            cursor: isDisabled ? "default" : "pointer",
            outline: style.id === selectedId ? "3px solid var(--color-accent)" : "1px solid var(--color-border)",
            outlineOffset: style.id === selectedId ? 2 : 0,
          }}
        >
          <StyleProvider style={style}>
            <span style={{ display: "grid", gap: 10, padding: 14 }}>
              <span style={{ fontFamily: "var(--font-family-heading)", fontWeight: style.headingWeight, fontSize: 18 }}>{style.name}</span>
              <span aria-hidden style={{ display: "flex", gap: 6 }}>
                {[style.colors.accent, style.colors.text, style.colors.surface].map((color, index) => (
                  <span
                    key={index}
                    style={{ width: 20, height: 20, background: color, border: "1px solid var(--color-border-emphasized)", borderRadius: "var(--radius-element)" }}
                  />
                ))}
              </span>
            </span>
          </StyleProvider>
        </button>
      ))}
    </div>
  );
}
